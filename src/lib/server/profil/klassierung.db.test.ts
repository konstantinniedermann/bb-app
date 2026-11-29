import { eq } from 'drizzle-orm';
import { afterAll, describe, expect, test } from 'vitest';
import { legeMitgliedAn } from '../../../../tests/hilfen/mitglieder.ts';
import { ladeVerlauf } from '../admin/verlauf.ts';
import { erstelleDb } from '../db/index.ts';
import { mitglied } from '../db/schema.ts';
import { setzeKlassierung } from './klassierung.ts';

const db = erstelleDb(process.env.DATABASE_URL!);

afterAll(async () => {
	await db.$client.end();
});

const JETZT = new Date('2026-12-31T23:30:00Z');

async function neuesMitglied(teil: Partial<typeof mitglied.$inferInsert> = {}) {
	const m = await legeMitgliedAn(db);
	if (Object.keys(teil).length > 0) {
		await db.update(mitglied).set(teil).where(eq(mitglied.id, m.mitgliedId));
	}
	return m.mitgliedId;
}

async function zeile(id: number) {
	const [z] = await db.select().from(mitglied).where(eq(mitglied.id, id));
	return z;
}

const verlauf = (id: number) => ladeVerlauf(db, { mitgliedId: id, grenze: 20 });

describe('Klassierung im Profil', () => {
	test('FR-37: Klassierung im Profil ändern schreibt den Verlauf', async () => {
		const id = await neuesMitglied({ klassierung: 'R3', geschlecht: 'm', jahrgang: 1990 });
		expect(await setzeKlassierung(db, id, 'R5', JETZT)).toBe('ok');
		expect((await zeile(id)).klassierung).toBe('R5');
		expect((await verlauf(id)).map((e) => [e.aktion, e.detail])).toEqual([
			['feld-geaendert', 'klassierung']
		]);

		// Gleicher Wert: ok ohne neuen Eintrag.
		expect(await setzeKlassierung(db, id, 'R5', JETZT)).toBe('ok');
		expect(await verlauf(id)).toHaveLength(1);

		expect(await setzeKlassierung(db, id, 'R0', JETZT)).toBe('eingabe');
		expect(await setzeKlassierung(db, id, null, JETZT)).toBe('eingabe');
		expect((await zeile(id)).klassierung).toBe('R5');

		expect(await setzeKlassierung(db, -1, 'R1', JETZT)).toBe('nicht-gefunden');
	});
});
