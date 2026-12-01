import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterAll, describe, expect, test } from 'vitest';
import { legeMitgliedAn } from '../../../../tests/hilfen/mitglieder.ts';
import { legeAnlassAn } from '../anlass/anlaesse.ts';
import { erstelleDb } from '../db/index.ts';
import { mitteilung } from '../db/schema.ts';
import { aendereMitteilung, hefteAn, loescheMitteilung } from './pflege.ts';
import { legeMitteilungAn, setzeZahlen } from './verlauf.ts';

const db = erstelleDb(process.env.DATABASE_URL!);
afterAll(async () => {
	await db.$client.end();
});

const GESENDET = new Date('2026-11-02T12:00:00Z');
const SPAETER = new Date('2026-11-05T08:00:00Z');
const ZAHLEN = { push: 3, mails: 2, ersatzMails: 1, nichtErreichbar: 4 };

async function verein(titel = `Hinweis ${randomUUID().slice(0, 8)}`) {
	const m = await legeMitgliedAn(db);
	const id = await legeMitteilungAn(
		db,
		{ art: 'verein' },
		{ absenderId: m.mitgliedId, titel, text: 'Alt', auswahl: 'alle', weg: 'push' },
		GESENDET
	);
	await setzeZahlen(db, id, ZAHLEN);
	return id;
}

async function zumAnlass() {
	const m = await legeMitgliedAn(db);
	const anlassId = await legeAnlassAn(db, m.mitgliedId, {
		titel: `Anlass ${randomUUID()}`,
		beginn: new Date('2099-03-19T18:30:00Z'),
		ort: 'Clubhaus',
		einladung: '',
		anmeldeschluss: new Date('2099-03-16T22:59:00Z')
	});
	return legeMitteilungAn(
		db,
		{ art: 'anlass', anlassId },
		{ absenderId: m.mitgliedId, titel: 'Anlass', text: 'Alt', auswahl: 'alle', weg: 'push' },
		GESENDET
	);
}

const zeile = async (id: number) =>
	(await db.select().from(mitteilung).where(eq(mitteilung.id, id)))[0];

describe('Mitteilungen pflegen', () => {
	test('BB-FR-10: Ändern setzt Titel, Text und geändert am; Zeit, Weg und Zahlen bleiben', async () => {
		const id = await verein();
		expect(await aendereMitteilung(db, id, { titel: 'Neu', text: 'Neuer Text' }, SPAETER)).toBe(
			'ok'
		);
		expect(await zeile(id)).toMatchObject({
			titel: 'Neu',
			text: 'Neuer Text',
			geaendertAm: SPAETER,
			gesendetAm: GESENDET,
			weg: 'push',
			...ZAHLEN
		});
	});

	test('BB-FR-10: Anheften und Ablösen ändert nur das Kennzeichen', async () => {
		const id = await verein();
		expect(await hefteAn(db, id, true)).toBe('ok');
		expect(await zeile(id)).toMatchObject({ angeheftet: true, geaendertAm: null });
		expect(await hefteAn(db, id, false)).toBe('ok');
		expect((await zeile(id)).angeheftet).toBe(false);
	});

	test('BB-FR-10: Löschen entfernt die Mitteilung endgültig, ein zweites Mal nicht gefunden', async () => {
		const id = await verein();
		expect(await loescheMitteilung(db, id)).toBe('ok');
		expect(await zeile(id)).toBeUndefined();
		expect(await loescheMitteilung(db, id)).toBe('nicht-gefunden');
	});

	test('BB-FR-10: Mitteilungen zu Anlässen und unbekannte Ids pflegt sie nicht', async () => {
		const anlass = await zumAnlass();
		for (const id of [anlass, 2_000_000_000]) {
			expect(await aendereMitteilung(db, id, { titel: 'X', text: 'Y' }, SPAETER)).toBe(
				'nicht-gefunden'
			);
			expect(await hefteAn(db, id, true)).toBe('nicht-gefunden');
			expect(await loescheMitteilung(db, id)).toBe('nicht-gefunden');
		}
		expect(await zeile(anlass)).toMatchObject({ titel: 'Anlass', angeheftet: false });
	});
});
