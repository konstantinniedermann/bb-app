import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import {
	legeEigeneDatenbankAn,
	type EigeneDatenbank
} from '../../../../tests/hilfen/eigene-datenbank.ts';
import { legeMitgliedAn } from '../../../../tests/hilfen/mitglieder.ts';
import type { Db } from '../db/index.ts';
import { aenderung, kontoRolle } from '../db/schema.ts';
import {
	entziehRolle,
	istAdministration,
	ladeRollen,
	vergibRolle,
	verwaltungsrollen
} from './rollen.ts';

// «Letzte Administration» ist eine globale Eigenschaft; die gemeinsame Test-Datenbank teilen sich
// mehrere Dateien. Darum bekommt diese Datei eine eigene Datenbank.
let eigene: EigeneDatenbank | undefined;
let db: Db;

beforeAll(async () => {
	eigene = await legeEigeneDatenbankAn('rollen');
	db = eigene.db;
});

afterAll(async () => {
	await eigene?.abbauen();
});

const jetzt = new Date('2026-11-02T12:00:00Z');

async function leereRollen() {
	await db.delete(kontoRolle);
}

const verlaufVon = (mitgliedId: number) =>
	db.select().from(aenderung).where(eq(aenderung.mitgliedId, mitgliedId));

describe('Rollen', () => {
	test('BB-RR-01, A-ROLLE-01, A-ROLLE-03, RR-01, FR-03: Administration vergibt und entzieht Rollen einzeln, Verlauf je Rolle', async () => {
		await leereRollen();
		const admin = await legeMitgliedAn(db, { rollen: ['admin'] });
		const ziel = await legeMitgliedAn(db);
		const urheber = { art: 'admin', mitgliedId: admin.mitgliedId } as const;

		expect(await vergibRolle(db, urheber, ziel.mitgliedId, 'vorstand', jetzt)).toBe('ok');
		expect(await vergibRolle(db, urheber, ziel.mitgliedId, 'admin', jetzt)).toBe('ok');
		expect((await ladeRollen(db, ziel.kontoId)).sort()).toEqual(['admin', 'vorstand']);
		expect(await entziehRolle(db, urheber, ziel.mitgliedId, 'admin', jetzt)).toBe('ok');
		expect(await ladeRollen(db, ziel.kontoId)).toEqual(['vorstand']);

		const verlauf = await verlaufVon(ziel.mitgliedId);
		expect(verlauf.map((z) => [z.aktion, z.detail, z.urheberMitgliedId]).sort()).toEqual([
			['rolle-entzogen', 'admin', admin.mitgliedId],
			['rolle-vergeben', 'admin', admin.mitgliedId],
			['rolle-vergeben', 'vorstand', admin.mitgliedId]
		]);
	});

	test('Doppelt vergeben oder schon entzogen: ok, kein zweiter Verlaufseintrag', async () => {
		await leereRollen();
		const admin = await legeMitgliedAn(db, { rollen: ['admin'] });
		const ziel = await legeMitgliedAn(db, { rollen: ['vorstand'] });
		const urheber = { art: 'admin', mitgliedId: admin.mitgliedId } as const;
		expect(await vergibRolle(db, urheber, ziel.mitgliedId, 'vorstand', jetzt)).toBe('ok');
		expect(await ladeRollen(db, ziel.kontoId)).toEqual(['vorstand']);
		expect(await entziehRolle(db, urheber, ziel.mitgliedId, 'admin', jetzt)).toBe('ok');
		expect(await verlaufVon(ziel.mitgliedId)).toHaveLength(0);
		expect(await entziehRolle(db, urheber, ziel.mitgliedId, 'vorstand', jetzt)).toBe('ok');
		expect(await entziehRolle(db, urheber, ziel.mitgliedId, 'vorstand', jetzt)).toBe('ok');
		expect(await verlaufVon(ziel.mitgliedId)).toHaveLength(1);
	});

	test('Unbekanntes Mitglied ergibt nicht-gefunden', async () => {
		const u = { art: 'automatisch' } as const;
		expect(await vergibRolle(db, u, 2_000_000_000, 'vorstand', jetzt)).toBe('nicht-gefunden');
		expect(await entziehRolle(db, u, 2_000_000_000, 'vorstand', jetzt)).toBe('nicht-gefunden');
	});

	test('BB-RR-02, RR-03: die letzte Administration kann admin nicht abgeben', async () => {
		await leereRollen();
		const admin = await legeMitgliedAn(db, { rollen: ['admin', 'vorstand'] });
		const urheber = { art: 'admin', mitgliedId: admin.mitgliedId } as const;
		expect(await entziehRolle(db, urheber, admin.mitgliedId, 'admin', jetzt)).toBe('letzter-admin');
		expect((await ladeRollen(db, admin.kontoId)).sort()).toEqual(['admin', 'vorstand']);
		expect(await istAdministration(db, admin.kontoId)).toBe(true);
		expect(await verlaufVon(admin.mitgliedId)).toHaveLength(0);
	});

	test('RR-03: vorstand entziehen ist ohne Untergrenze', async () => {
		await leereRollen();
		const admin = await legeMitgliedAn(db, { rollen: ['admin', 'vorstand'] });
		const urheber = { art: 'admin', mitgliedId: admin.mitgliedId } as const;
		expect(await entziehRolle(db, urheber, admin.mitgliedId, 'vorstand', jetzt)).toBe('ok');
		expect(await ladeRollen(db, admin.kontoId)).toEqual(['admin']);
		const einziger = await legeMitgliedAn(db, { rollen: ['vorstand'] });
		expect(await entziehRolle(db, urheber, einziger.mitgliedId, 'vorstand', jetzt)).toBe('ok');
		expect(await ladeRollen(db, einziger.kontoId)).toEqual([]);
	});

	test('RR-03: mit einer zweiten Administration darf die Rolle entzogen werden', async () => {
		await leereRollen();
		const a = await legeMitgliedAn(db, { rollen: ['admin'] });
		const b = await legeMitgliedAn(db, { rollen: ['admin'] });
		const urheber = { art: 'admin', mitgliedId: a.mitgliedId } as const;
		expect(await entziehRolle(db, urheber, a.mitgliedId, 'admin', jetzt)).toBe('ok');
		expect(await istAdministration(db, a.kontoId)).toBe(false);
		expect(await istAdministration(db, b.kontoId)).toBe(true);
	});

	test('RR-03: zwei Administrationen entziehen sich gleichzeitig die Rolle — einer bleibt', async () => {
		for (let lauf = 0; lauf < 5; lauf++) {
			await leereRollen();
			const a = await legeMitgliedAn(db, { rollen: ['admin'] });
			const b = await legeMitgliedAn(db, { rollen: ['admin'] });
			const ergebnisse = await Promise.all([
				entziehRolle(db, { art: 'admin', mitgliedId: a.mitgliedId }, b.mitgliedId, 'admin', jetzt),
				entziehRolle(db, { art: 'admin', mitgliedId: b.mitgliedId }, a.mitgliedId, 'admin', jetzt)
			]);
			expect([...ergebnisse].sort()).toEqual(['letzter-admin', 'ok']);
			const admins = [
				await istAdministration(db, a.kontoId),
				await istAdministration(db, b.kontoId)
			];
			expect(admins.filter(Boolean)).toHaveLength(1);
		}
	});

	test('RR-08: eine gesperrte zweite Administration zählt nicht', async () => {
		await leereRollen();
		const gesperrt = await legeMitgliedAn(db, { rollen: ['admin'], gesperrt: true });
		const ausgetreten = await legeMitgliedAn(db, { rollen: ['admin'], status: 'ausgetreten' });
		expect(await istAdministration(db, gesperrt.kontoId)).toBe(false);
		expect(await istAdministration(db, ausgetreten.kontoId)).toBe(false);
		// Ein gesperrter oder ausgetretener Administration ist kein Ersatz: der aktive bleibt der letzte.
		const aktiv = await legeMitgliedAn(db, { rollen: ['admin'] });
		expect(await entziehRolle(db, { art: 'automatisch' }, aktiv.mitgliedId, 'admin', jetzt)).toBe(
			'letzter-admin'
		);
	});

	test('BB-RR-08, RR-07, RR-08: Verwaltungsrollen admin und vorstand, nur ungesperrt und aktiv', async () => {
		const alle = await legeMitgliedAn(db, { rollen: ['admin', 'vorstand'] });
		const nurMitglieder = await legeMitgliedAn(db, { rollen: ['vorstand'] });
		const ohne = await legeMitgliedAn(db);
		const gesperrt = await legeMitgliedAn(db, { rollen: ['admin', 'vorstand'], gesperrt: true });
		const ausgetreten = await legeMitgliedAn(db, {
			rollen: ['vorstand'],
			status: 'ausgetreten'
		});
		expect(await verwaltungsrollen(db, alle.kontoId)).toEqual(['admin', 'vorstand']);
		expect(await verwaltungsrollen(db, nurMitglieder.kontoId)).toEqual(['vorstand']);
		expect(await verwaltungsrollen(db, ohne.kontoId)).toEqual([]);
		expect(await verwaltungsrollen(db, gesperrt.kontoId)).toEqual([]);
		expect(await verwaltungsrollen(db, ausgetreten.kontoId)).toEqual([]);
		expect(await verwaltungsrollen(db, 2_000_000_000)).toEqual([]);
	});
});
