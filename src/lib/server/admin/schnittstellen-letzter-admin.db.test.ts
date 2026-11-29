import { and, eq, ne } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { ereignis } from '../../../../tests/hilfen/anfrage.ts';
import {
	legeEigeneDatenbankAn,
	type EigeneDatenbank
} from '../../../../tests/hilfen/eigene-datenbank.ts';
import { legeMitgliedAn } from '../../../../tests/hilfen/mitglieder.ts';
import { kontoRolle } from '../db/schema.ts';
import { istAdministration } from './rollen.ts';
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
	test('BB-RR-02, RR-03: die letzte Administration kann sich admin nicht entziehen → 409 letzter-admin', async () => {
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
		// Die angemeldete Administration gibt admin ab und hat danach nur noch vorstand.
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

	test('BB-RR-02: die letzte Administration tritt nicht aus: selbst → eigenes-konto, Vorstand → kein-admin', async () => {
		const { d: dAdmin, admin, konto: eigenes } = await bestaetigteAdministration(['admin']);
		const { d, konto: vorstand } = await bestaetigteAdministration(['vorstand']);
		// Die Tests davor haben weitere Administrationen angelegt; diese soll die einzige sein.
		await eigene!.db
			.delete(kontoRolle)
			.where(and(eq(kontoRolle.rolle, 'admin'), ne(kontoRolle.kontoId, admin.kontoId)));
		// Austritt und Löschen erfasst nur die Administration (BB-RR-05), sich selbst nie (RR-10):
		// Die Untergrenze in `mitgliedschaft.ts` ist damit über die Schnittstelle nicht erreichbar.
		for (const fn of [postAustritt, postLoeschen]) {
			const params = { id: String(admin.mitgliedId) };
			const selbst = await fn(dAdmin, ereignis({ body: {}, params, konto: eigenes }));
			expect([selbst.status, await selbst.json()]).toEqual([409, { fehler: 'eigenes-konto' }]);
			const fremd = await fn(d, ereignis({ body: {}, params, konto: vorstand }));
			expect([fremd.status, await fremd.json()]).toEqual([403, { fehler: 'kein-admin' }]);
		}
		expect(await istAdministration(eigene!.db, admin.kontoId)).toBe(true);
	});
});
