import { eq } from 'drizzle-orm';
import { afterAll, describe, expect, test, vi } from 'vitest';
import { legeMitgliedAn } from '../../../../tests/hilfen/mitglieder.ts';
import { erstelleDb } from '../db/index.ts';
import { konto } from '../db/schema.ts';
import type { Mailer } from '../login/dienst.ts';
import { erstelleSitzung } from '../login/sitzung.ts';
import { ladeEin, listeEinladungen, type EinladungAbh } from './einladung.ts';

const db = erstelleDb(process.env.DATABASE_URL!);

afterAll(async () => {
	await db.$client.end();
});

const t1 = new Date('2026-12-01T10:00:00Z');
const t2 = new Date('2026-12-08T10:00:00Z');

function abh(mailer: Mailer = vi.fn<Mailer>(async () => {})): EinladungAbh {
	return { db, mailer, adresse: 'https://badibeach.example.org', kontakt: 'kontakt@example.org' };
}

const eingeladenAm = async (kontoId: number) =>
	(await db.select({ am: konto.eingeladenAm }).from(konto).where(eq(konto.id, kontoId)))[0].am;

describe('Einladungen', () => {
	test('BB-FR-15: Liste zeigt nur aktive Mitglieder mit Stand offen, eingeladen, angemeldet', async () => {
		const offen = await legeMitgliedAn(db, { vorname: 'Ola', nachname: 'Offen' });
		const eingeladen = await legeMitgliedAn(db, { vorname: 'Eli', nachname: 'Eingeladen' });
		const angemeldet = await legeMitgliedAn(db, { vorname: 'Ari', nachname: 'Angemeldet' });
		const weg = await legeMitgliedAn(db, { nachname: 'Ausgetreten', status: 'ausgetreten' });
		await db.update(konto).set({ eingeladenAm: t1 }).where(eq(konto.id, eingeladen.kontoId));
		await erstelleSitzung(db, angemeldet.kontoId, t1);

		const liste = await listeEinladungen(db, t1);
		const von = (id: number) => liste.find((z) => z.id === id);
		expect(von(offen.mitgliedId)).toMatchObject({
			name: 'Offen, Ola',
			stand: 'offen',
			eingeladenAm: null
		});
		expect(von(eingeladen.mitgliedId)).toMatchObject({ stand: 'eingeladen', eingeladenAm: t1 });
		expect(von(angemeldet.mitgliedId)).toMatchObject({ stand: 'angemeldet' });
		expect(von(weg.mitgliedId)).toBeUndefined();
	});

	test('BB-FR-15: ladeEin schickt je Mitglied eine Mail an seine Adresse und setzt eingeladen am', async () => {
		const mitRuf = await legeMitgliedAn(db, { vorname: 'Johanna', rufname: 'Jo' });
		const ohneRuf = await legeMitgliedAn(db, { vorname: 'Beat' });
		const mailer = vi.fn<Mailer>(async () => {});

		const r = await ladeEin(abh(mailer), [mitRuf.mitgliedId, ohneRuf.mitgliedId], t1);

		expect(r).toEqual({ gesendet: 2, nichtGesendet: 0 });
		expect(mailer).toHaveBeenCalledTimes(2);
		const an = mailer.mock.calls.map(([m]) => m);
		expect(an.find((m) => m.an === mitRuf.email)?.text).toContain('Hallo Jo\n');
		expect(an.find((m) => m.an === ohneRuf.email)?.text).toContain('Hallo Beat\n');
		expect(an[0].betreff).toBe('Die Badibeach-App ist da');
		expect(await eingeladenAm(mitRuf.kontoId)).toEqual(t1);
		expect(await eingeladenAm(ohneRuf.kontoId)).toEqual(t1);
	});

	test('BB-FR-15: doppelte IDs gehen nur einmal raus', async () => {
		const m = await legeMitgliedAn(db);
		const mailer = vi.fn<Mailer>(async () => {});
		const r = await ladeEin(abh(mailer), [m.mitgliedId, m.mitgliedId], t1);
		expect(r).toEqual({ gesendet: 1, nichtGesendet: 0 });
		expect(mailer).toHaveBeenCalledTimes(1);
	});

	test('BB-FR-15: ausgetretenes oder unbekanntes Mitglied wird übersprungen', async () => {
		const weg = await legeMitgliedAn(db, { status: 'ausgetreten' });
		const mailer = vi.fn<Mailer>(async () => {});
		const r = await ladeEin(abh(mailer), [weg.mitgliedId, 2_000_000_000], t1);
		expect(r).toEqual({ gesendet: 0, nichtGesendet: 2 });
		expect(mailer).not.toHaveBeenCalled();
		expect(await eingeladenAm(weg.kontoId)).toBeNull();
	});

	test('BB-FR-15: gesperrtes Konto steht nicht in der Liste und bekommt keine Einladung', async () => {
		const gesperrt = await legeMitgliedAn(db, { gesperrt: true });
		const mailer = vi.fn<Mailer>(async () => {});
		expect((await listeEinladungen(db, t1)).some((z) => z.id === gesperrt.mitgliedId)).toBe(false);
		expect(await ladeEin(abh(mailer), [gesperrt.mitgliedId], t1)).toEqual({
			gesendet: 0,
			nichtGesendet: 1
		});
		expect(mailer).not.toHaveBeenCalled();
	});

	test('BB-FR-15: wirft der Mailer, bleiben die anderen gesendet und dieses offen', async () => {
		const gut = await legeMitgliedAn(db);
		const schlecht = await legeMitgliedAn(db);
		const log = vi.spyOn(console, 'error').mockImplementation(() => {});
		const mailer = vi.fn<Mailer>(async ({ an }) => {
			if (an === schlecht.email) throw new Error(`SMTP lehnt ${an} ab`);
		});
		try {
			const r = await ladeEin(abh(mailer), [schlecht.mitgliedId, gut.mitgliedId], t1);
			expect(r).toEqual({ gesendet: 1, nichtGesendet: 1 });
			expect(await eingeladenAm(gut.kontoId)).toEqual(t1);
			expect(await eingeladenAm(schlecht.kontoId)).toBeNull();
			expect(log.mock.calls).toEqual([['Einladung nicht versandt']]);
		} finally {
			log.mockRestore();
		}
	});

	test('BB-FR-15: erneute Einladung setzt das Datum neu', async () => {
		const m = await legeMitgliedAn(db);
		await ladeEin(abh(), [m.mitgliedId], t1);
		await ladeEin(abh(), [m.mitgliedId], t2);
		expect(await eingeladenAm(m.kontoId)).toEqual(t2);
	});
});
