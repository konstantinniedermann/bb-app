import { and, eq, ne } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { ereignis } from '../../../../tests/hilfen/anfrage.ts';
import {
	legeEigeneDatenbankAn,
	type EigeneDatenbank
} from '../../../../tests/hilfen/eigene-datenbank.ts';
import { legeMitgliedAn } from '../../../../tests/hilfen/mitglieder.ts';
import { kontoRolle } from '../db/schema.ts';
import { erstelleBremsen } from '../login/bremse.ts';
import { erstelleSitzung, pruefeSitzung } from '../login/sitzung.ts';
import type { MitteilungAdminDienste } from '../mitteilung/typen.ts';
import {
	postAustritt,
	postLoeschen,
	postRolleEntziehen,
	postRolleVergeben
} from './schnittstellen.ts';
import { erstelleZugangDienst } from './zugang.ts';

// «Letzter Admin» ist global; darum eine eigene Datenbank statt der gemeinsamen.
let eigene: EigeneDatenbank | undefined;

beforeAll(async () => {
	eigene = await legeEigeneDatenbankAn('letzter_admin');
});

afterAll(async () => {
	await eigene?.abbauen();
});

const start = new Date('2026-11-02T12:00:00Z');

async function bestaetigteAdministration(rollen: string[] = ['admin', 'vorstand']) {
	const db = eigene!.db;
	const post: { text: string }[] = [];
	const zugang = erstelleZugangDienst({
		db,
		schluessel: 'x'.repeat(40),
		kontakt: 'kontakt@example.org',
		mailer: async (n) => {
			post.push(n);
		},
		bremsen: erstelleBremsen(),
		jetzt: () => start
	});
	const d: MitteilungAdminDienste = {
		db,
		zugang,
		hinweis: async () => {},
		jetzt: () => start,
		push: null,
		mailer: async () => {},
		adresse: 'https://badibeach.example.org',
		kontakt: 'kontakt@example.org'
	};
	const admin = await legeMitgliedAn(db, { rollen });
	const kennung = await erstelleSitzung(db, admin.kontoId, start);
	const konto = (await pruefeSitzung(db, kennung, start))!.konto;
	await (
		await zugang.fordereCodeAn(konto)
	).arbeit;
	expect(await zugang.bestaetige(konto, post[0].text.slice(0, 6))).toBe('ok');
	return { d, admin, konto };
}

describe('Admin-Schnittstelle Rollen, eigene Datenbank', () => {
	test('RR-03: die letzte Administration kann sich admin nicht entziehen → 409 letzter-admin', async () => {
		const { d, admin, konto } = await bestaetigteAdministration();
		const r = await postRolleEntziehen(
			d,
			ereignis({ body: { mitgliedId: admin.mitgliedId, rolle: 'admin' }, konto })
		);
		expect(r.status).toBe(409);
		expect(await r.json()).toEqual({ fehler: 'letzter-admin' });
	});

	test('Wer admin abgegeben hat, vergibt keine Rollen mehr → 403 kein-admin', async () => {
		const { d, konto } = await bestaetigteAdministration();
		const db = eigene!.db;
		const ziel = await legeMitgliedAn(db);
		// Der angemeldete Administration gibt admin ab und hat danach nur noch vorstand.
		await legeMitgliedAn(db, { rollen: ['admin'] });
		const abgeben = await postRolleEntziehen(
			d,
			ereignis({ body: { mitgliedId: konto.mitgliedId, rolle: 'admin' }, konto })
		);
		expect(abgeben.status).toBe(200);
		const r = await postRolleVergeben(
			d,
			ereignis({ body: { mitgliedId: ziel.mitgliedId, rolle: 'vorstand' }, konto })
		);
		expect(r.status).toBe(403);
		expect(await r.json()).toEqual({ fehler: 'kein-admin' });
	});

	test('RR-03: Austritt und Vormerken des letzten Administrationen → 409 letzter-admin', async () => {
		const { admin } = await bestaetigteAdministration();
		// RR-10: Den Austritt erfasst jemand anderes aus der Administration (zählt nicht als Administration).
		const { d, konto } = await bestaetigteAdministration(['vorstand']);
		// Die Tests davor haben weitere Administrationen angelegt; dieser soll der einzige sein.
		await eigene!.db
			.delete(kontoRolle)
			.where(and(eq(kontoRolle.rolle, 'admin'), ne(kontoRolle.kontoId, admin.kontoId)));
		for (const fn of [postAustritt, postLoeschen]) {
			const r = await fn(
				d,
				ereignis({ body: {}, params: { id: String(admin.mitgliedId) }, konto })
			);
			expect(r.status).toBe(409);
			expect(await r.json()).toEqual({ fehler: 'letzter-admin' });
		}
	});
});
