import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { ereignis } from '../../../../tests/hilfen/anfrage.ts';
import {
	legeEigeneDatenbankAn,
	type EigeneDatenbank
} from '../../../../tests/hilfen/eigene-datenbank.ts';
import { legeMitgliedAn } from '../../../../tests/hilfen/mitglieder.ts';
import { legeAnlassAn } from '../anlass/anlaesse.ts';
import type { Db } from '../db/index.ts';
import { mitglied, mitteilung } from '../db/schema.ts';
import { erstelleSitzung, pruefeSitzung, type AngemeldetesKonto } from '../login/sitzung.ts';
import { getMitteilung, getMitteilungen } from './schnittstellen.ts';
import type { MitteilungDienste } from './typen.ts';
import { ladeEinzelne, ladeUebersicht } from './uebersicht.ts';

// Die Übersicht zeigt alle Mitteilungen an den Verein: darum eine eigene Datenbank, in der nur
// die Mitteilungen dieser Datei stehen.
let eigene: EigeneDatenbank | undefined;
const db = (): Db => eigene!.db;

beforeAll(async () => {
	eigene = await legeEigeneDatenbankAn('mitteilung_uebersicht');
});

afterAll(async () => {
	await eigene?.abbauen();
});

const JETZT = new Date('2026-11-02T12:00:00Z');
const TAG = 24 * 60 * 60 * 1000;
const d = (): MitteilungDienste => ({ db: db(), vapidOeffentlich: null, jetzt: () => JETZT });

async function einloggen(): Promise<AngemeldetesKonto> {
	const m = await legeMitgliedAn(db());
	const kennung = await erstelleSitzung(db(), m.kontoId, JETZT);
	return (await pruefeSitzung(db(), kennung, JETZT))!.konto;
}

type Teil = Partial<typeof mitteilung.$inferInsert>;

async function lege(titel: string, tageAlt: number, teil: Teil = {}): Promise<number> {
	const [z] = await db()
		.insert(mitteilung)
		.values({
			bezug: 'verein',
			gesendetAm: new Date(JETZT.getTime() - tageAlt * TAG),
			titel,
			text: `Text zu ${titel}`,
			auswahl: 'alle',
			weg: 'push',
			push: 7,
			mails: 3,
			...teil
		})
		.returning({ id: mitteilung.id });
	return z.id;
}

describe('Übersicht der Mitteilungen', () => {
	test('BB-FR-11: angeheftete zuerst, dann die neueste zuerst; nur an alle im Verein', async () => {
		await db().delete(mitteilung);
		const absender = await legeMitgliedAn(db(), { vorname: 'Vera', nachname: 'Vorstand' });
		const m = await legeMitgliedAn(db());
		const anlassId = await legeAnlassAn(db(), m.mitgliedId, {
			titel: `Anlass ${randomUUID()}`,
			beginn: new Date('2099-03-19T18:30:00Z'),
			ort: 'Clubhaus',
			einladung: '',
			anmeldeschluss: new Date('2099-03-16T22:59:00Z')
		});
		await lege('alt', 400, { absenderId: absender.mitgliedId });
		await lege('neu', 1);
		await lege('angeheftet alt', 300, { angeheftet: true });
		await lege('mittel', 30, { geaendertAm: JETZT });
		await lege('angeheftet neu', 10, { angeheftet: true });
		// Nicht in der Übersicht: zu einem Anlass, und ältere Mitteilungen an eine Rolle (MyTCO).
		await lege('zum Anlass', 0, { bezug: 'anlass', anlassId, angeheftet: true });
		await lege('an die Administration', 0, { auswahl: 'rolle-admin' });

		const liste = await ladeUebersicht(db());
		expect(liste.map((e) => e.titel)).toEqual([
			'angeheftet neu',
			'angeheftet alt',
			'neu',
			'mittel',
			'alt'
		]);
		expect(liste.find((e) => e.titel === 'mittel')?.geaendertAm).toEqual(JETZT);
		expect(liste.find((e) => e.titel === 'alt')).toMatchObject({
			absender: { rufname: null, vorname: 'Vera', nachname: 'Vorstand' },
			text: 'Text zu alt',
			angeheftet: false,
			geaendertAm: null
		});
		expect(liste.find((e) => e.titel === 'neu')?.absender).toBeNull();
	});

	test('BB-FR-11: die Schnittstelle liefert die Übersicht ohne Zahlen, Weg und Auswahl', async () => {
		await db().delete(mitteilung);
		const id = await lege('Hinweis', 2);
		const konto = await einloggen();
		const r = await getMitteilungen(d(), ereignis({ method: 'GET', konto }));
		expect(r.status).toBe(200);
		expect(r.headers.get('cache-control')).toBe('no-store');
		expect(await r.json()).toEqual({
			mitteilungen: [
				{
					id,
					titel: 'Hinweis',
					text: 'Text zu Hinweis',
					gesendetAm: new Date(JETZT.getTime() - 2 * TAG).toISOString(),
					geaendertAm: null,
					angeheftet: false,
					absender: null
				}
			]
		});
	});

	test('BB-FR-11: eine Mitteilung einzeln; unbekannt, zum Anlass oder an eine Rolle → 404', async () => {
		await db().delete(mitteilung);
		const konto = await einloggen();
		const id = await lege('Einzeln', 1);
		const r = await getMitteilung(
			d(),
			ereignis({ method: 'GET', konto, params: { id: String(id) } })
		);
		expect([r.status, (await r.json()).mitteilung.titel]).toEqual([200, 'Einzeln']);
		expect((await ladeEinzelne(db(), id))?.titel).toBe('Einzeln');

		const m = await legeMitgliedAn(db());
		const anlassId = await legeAnlassAn(db(), m.mitgliedId, {
			titel: `Anlass ${randomUUID()}`,
			beginn: new Date('2099-03-19T18:30:00Z'),
			ort: 'Clubhaus',
			einladung: '',
			anmeldeschluss: new Date('2099-03-16T22:59:00Z')
		});
		const zumAnlass = await lege('zum Anlass', 0, { bezug: 'anlass', anlassId });
		const anRolle = await lege('an Rolle', 0, { auswahl: 'rolle-vorstand' });
		for (const roh of [String(zumAnlass), String(anRolle), '2000000000', 'abc']) {
			const n = await getMitteilung(d(), ereignis({ method: 'GET', konto, params: { id: roh } }));
			expect([roh, n.status, await n.json()]).toEqual([roh, 404, { fehler: 'nicht-gefunden' }]);
		}
	});

	test('BB-RR-04: ein Mitglied sieht vom Absender nur den Namen, sonst keine Mitgliederdaten', async () => {
		await db().delete(mitteilung);
		const absender = await legeMitgliedAn(db(), { vorname: 'Sina', nachname: 'Sender' });
		await lege('Mit Absender', 1, { absenderId: absender.mitgliedId });
		const [zeile] = await db().select().from(mitglied).where(eq(mitglied.id, absender.mitgliedId));
		const konto = await einloggen();
		const roh = await (await getMitteilungen(d(), ereignis({ method: 'GET', konto }))).text();
		expect(JSON.parse(roh).mitteilungen[0].absender).toEqual({
			rufname: null,
			vorname: 'Sina',
			nachname: 'Sender'
		});
		for (const teil of [zeile.email, zeile.mitgliedernummer, '"push"', '"mails"', '"weg"'])
			if (teil) expect(roh).not.toContain(teil);
	});

	test('BB-FR-11: ohne Sitzung 401', async () => {
		const r = await getMitteilungen(d(), ereignis({ method: 'GET' }));
		expect([r.status, await r.json()]).toEqual([401, { fehler: 'abgemeldet' }]);
	});
});
