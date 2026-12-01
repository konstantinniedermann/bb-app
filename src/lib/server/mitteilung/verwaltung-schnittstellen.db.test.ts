import { randomUUID } from 'node:crypto';
import { count, eq } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { ereignis } from '../../../../tests/hilfen/anfrage.ts';
import {
	legeEigeneDatenbankAn,
	type EigeneDatenbank
} from '../../../../tests/hilfen/eigene-datenbank.ts';
import { legeMitgliedAn } from '../../../../tests/hilfen/mitglieder.ts';
import { FELD_MELDUNG, vorlagenAnlass } from '../../mitteilung/vorlagen.ts';
import { riegel, setzeAnsicht } from '../admin/ansicht.ts';
import { erstelleZugangDienst } from '../admin/zugang.ts';
import { legeAnlassAn, melde } from '../anlass/anlaesse.ts';
import type { Db } from '../db/index.ts';
import { kontoRolle, mitteilung, pushAbo, sitzung } from '../db/schema.ts';
import { erstelleBremsen } from '../login/bremse.ts';
import type { Mailer } from '../login/dienst.ts';
import { erstelleSitzung, pruefeSitzung, type AngemeldetesKonto } from '../login/sitzung.ts';
import {
	MITTEILUNG_ADMIN_SCHNITTSTELLEN,
	getAnlassMitteilungen,
	getVereinMitteilungen,
	postAnlassSenden,
	postAnlassVorschau,
	postVereinAendern,
	postVereinAnheften,
	postVereinLoeschen,
	postVereinSenden,
	postVereinVorschau
} from './verwaltung-schnittstellen.ts';
import type { MitteilungAdminDienste } from './typen.ts';
import type { PushSender } from './versand.ts';

// FR-45 löscht alte Einträge über alle Bezüge, und der Verein sind alle aktiven Mitglieder: darum
// eine eigene Datenbank statt der gemeinsamen.
let eigene: EigeneDatenbank | undefined;
const db = (): Db => eigene!.db;

beforeAll(async () => {
	eigene = await legeEigeneDatenbankAn('mitteilung_admin');
});

afterAll(async () => {
	await eigene?.abbauen();
});

const logs = [
	vi.spyOn(console, 'error').mockImplementation(() => {}),
	vi.spyOn(console, 'warn').mockImplementation(() => {}),
	vi.spyOn(console, 'log').mockImplementation(() => {})
];
// SI-05: Jeder Test dieser Datei beweist, dass die Schnittstellen nichts loggen.
afterEach(() => {
	try {
		for (const l of logs) expect(l).not.toHaveBeenCalled();
	} finally {
		for (const l of logs) l.mockClear();
	}
});

// Sitzungen und fachliche Zeit wie in den übrigen Tests (Aufräumen beim Login).
const JETZT = new Date('2026-11-02T12:00:00Z');
const TAG = 24 * 60 * 60 * 1000;
const ADRESSE = 'https://badibeach.example.org';
const WERTE = () => ({
	titel: `GV ${randomUUID().slice(0, 8)}`,
	beginn: new Date('2027-03-19T18:30:00Z'),
	ort: 'Clubhaus',
	einladung: 'Traktanden',
	anmeldeschluss: new Date('2027-03-16T22:59:00Z')
});
const NACHRICHT = {
	titel: 'Erinnerung GV',
	text: 'Bitte melde dich bis Di, 16. März an oder ab.',
	weg: 'push-sonst-mail'
};

type Zuruf = { endpunkt: string; nutzlast: string };

function baue(teil: { push?: PushSender | null; mailer?: Mailer } = {}) {
	const post: { text: string }[] = [];
	const zugang = erstelleZugangDienst({
		db: db(),
		schluessel: 'x'.repeat(40),
		kontakt: 'kontakt@example.org',
		mailer: async (n) => {
			post.push(n);
		},
		bremsen: erstelleBremsen(),
		jetzt: () => JETZT
	});
	const pushes: Zuruf[] = [];
	const mails: Parameters<Mailer>[0][] = [];
	const d: MitteilungAdminDienste = {
		db: db(),
		zugang,
		hinweis: async () => {},
		jetzt: () => JETZT,
		push:
			teil.push === undefined
				? async (abo, nutzlast) => {
						pushes.push({ endpunkt: abo.endpunkt, nutzlast });
						return 'ok';
					}
				: teil.push,
		mailer:
			teil.mailer ??
			(async (n) => {
				mails.push(n);
			}),
		adresse: ADRESSE,
		kontakt: 'kontakt@example.org'
	};
	return { d, post, pushes, mails };
}

async function einloggen(kontoId: number): Promise<AngemeldetesKonto & { kennung: string }> {
	const kennung = await erstelleSitzung(db(), kontoId, JETZT);
	return { ...(await pruefeSitzung(db(), kennung, JETZT))!.konto, kennung };
}

async function bestaetigt(
	s: ReturnType<typeof baue>,
	rollen: string[],
	name: { vorname?: string; rufname?: string; nachname?: string } = {}
) {
	const m = await legeMitgliedAn(db(), { ...name, rollen });
	const konto = await einloggen(m.kontoId);
	await (
		await s.d.zugang.fordereCodeAn(konto)
	).arbeit;
	expect(await s.d.zugang.bestaetige(konto, s.post.at(-1)!.text.slice(0, 6))).toBe('ok');
	return { ...m, konto };
}

async function abo(kontoId: number) {
	const sitzungHash = randomUUID();
	await db().insert(sitzung).values({
		kennungHash: sitzungHash,
		kontoId,
		sitzungsversion: 1,
		erstelltAm: JETZT,
		zuletztGenutzt: JETZT
	});
	const a = {
		endpunkt: `https://fcm.googleapis.com/fcm/send/${randomUUID()}`,
		p256dh: 'erfundener-schluessel',
		auth: 'erfundenes-geheimnis'
	};
	await db()
		.insert(pushAbo)
		.values({ ...a, sitzungHash, kontoId, eingerichtetAm: JETZT });
	return a;
}

async function neuerAnlass(von: number) {
	const w = WERTE();
	return { id: await legeAnlassAn(db(), von, w), w };
}

/** Mitglied mit Antwort auf den Anlass. */
async function mitAntwort(
	anlassId: number,
	antwort: 'kommt' | 'kommt-nicht',
	name: { vorname?: string; rufname?: string; nachname?: string } = {}
) {
	const m = await legeMitgliedAn(db(), name);
	expect(await melde(db(), anlassId, m.mitgliedId, { antwort, bemerkung: null }, JETZT)).toBe('ok');
	return m;
}

const hole = (konto: AngemeldetesKonto, params: Record<string, string> = {}) =>
	ereignis({ method: 'GET', konto, params });
const schicke = (konto: AngemeldetesKonto, body: unknown, params: Record<string, string> = {}) =>
	ereignis({ konto, body, params });

const anzahlEintraege = async () => (await db().select({ n: count() }).from(mitteilung))[0].n;

describe('Schnittstellen für Mitteilungen (Verwaltung)', () => {
	test('FR-42: Vorstand sendet, Verlauf zeigt den Eintrag ohne Namen', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['admin', 'vorstand'], {
			vorname: 'Adelheid',
			rufname: 'Ada',
			nachname: 'Absender'
		});
		const { id, w } = await neuerAnlass(admin.mitgliedId);
		const mitPush = await mitAntwort(id, 'kommt', { nachname: 'Pushwerth' });
		const ohnePush = await mitAntwort(id, 'kommt', { nachname: 'Mailinger' });
		await mitAntwort(id, 'kommt-nicht', { nachname: 'Fernbleib' });
		const a = await abo(mitPush.kontoId);
		const params = { id: String(id) };

		const r = await postAnlassSenden(
			s.d,
			schicke(admin.konto, { ...NACHRICHT, auswahl: 'kommt' }, params)
		);
		expect([r.status, await r.json()]).toEqual([
			201,
			{ push: 1, mails: 1, ersatzMails: 0, nichtErreichbar: 0 }
		]);
		const link = `${ADRESSE}/anlass/${id}`;
		expect(s.pushes).toEqual([
			{
				endpunkt: a.endpunkt,
				nutzlast: JSON.stringify({ titel: NACHRICHT.titel, text: NACHRICHT.text, link })
			}
		]);
		expect(s.mails.map((m) => m.an)).toEqual([ohnePush.email]);
		expect(s.mails[0].text).toContain(link);

		const g = await getAnlassMitteilungen(s.d, hole(admin.konto, params));
		expect(g.status).toBe(200);
		expect(g.headers.get('cache-control')).toBe('no-store');
		const roh = await g.text();
		expect(JSON.parse(roh)).toEqual({
			vorlagen: vorlagenAnlass(w),
			verlauf: [
				{
					id: expect.any(Number),
					gesendetAm: JETZT.toISOString(),
					geaendertAm: null,
					angeheftet: false,
					absender: { rufname: 'Ada', vorname: 'Adelheid', nachname: 'Absender' },
					titel: NACHRICHT.titel,
					text: NACHRICHT.text,
					auswahl: 'kommt',
					weg: 'push-sonst-mail',
					push: 1,
					mails: 1,
					ersatzMails: 0,
					nichtErreichbar: 0
				}
			]
		});
		// Keine Empfänger im Verlauf, weder Name noch Adresse.
		for (const teil of ['Pushwerth', 'Mailinger', 'Fernbleib', ohnePush.email, a.endpunkt]) {
			expect(roh).not.toContain(teil);
		}
		// Der Verlauf des Vereins kennt den Eintrag des Anlasses nicht.
		const v = await getVereinMitteilungen(s.d, hole(admin.konto));
		expect([v.status, await v.json()]).toEqual([200, { vorlagen: [], verlauf: [] }]);
	});

	test('BB-FR-12: Verein sendet an alle, Link auf die Mitteilung, Verlauf getrennt', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['vorstand'], { vorname: 'Vera', nachname: 'Vorstand' });
		const vorher = await postVereinVorschau(
			s.d,
			schicke(admin.konto, { ...NACHRICHT, auswahl: 'alle' })
		);
		expect(vorher.status).toBe(200);
		const p = await vorher.json();
		const r = await postVereinSenden(s.d, schicke(admin.konto, { ...NACHRICHT, auswahl: 'alle' }));
		expect(r.status).toBe(201);
		const z = await r.json();
		expect(z.push + z.mails + z.ersatzMails + z.nichtErreichbar).toBe(p.anzahl);
		expect(s.mails).toHaveLength(z.mails);
		expect(s.mails.map((m) => m.an)).toContain(admin.email);
		const v = await (await getVereinMitteilungen(s.d, hole(admin.konto))).json();
		expect(v.vorlagen).toEqual([]);
		expect(v.verlauf).toHaveLength(1);
		expect(s.mails[0].text).toContain(`${ADRESSE}/mitteilungen/${v.verlauf[0].id}\n`);
		expect(v.verlauf[0]).toMatchObject({
			absender: { rufname: null, vorname: 'Vera', nachname: 'Vorstand' },
			auswahl: 'alle',
			...z
		});
		// Beim Verein gibt es nur «alle».
		const falsch = await postVereinSenden(
			s.d,
			schicke(admin.konto, { ...NACHRICHT, auswahl: 'kommt' })
		);
		expect([falsch.status, await falsch.json()]).toEqual([
			400,
			{ fehler: 'eingabe', felder: { auswahl: 'Bitte die Empfänger wählen.' } }
		]);
	});

	test('FR-42: unbekannter Anlass 404, falsche Eingabe 400 mit Feldern', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['admin', 'vorstand']);
		const vorher = await anzahlEintraege();
		for (const id of ['999999', 'abc']) {
			for (const [name, fn] of Object.entries({
				getAnlassMitteilungen,
				postAnlassVorschau,
				postAnlassSenden
			})) {
				const e = name.startsWith('get')
					? hole(admin.konto, { id })
					: schicke(admin.konto, { ...NACHRICHT, auswahl: 'alle' }, { id });
				const r = await fn(s.d, e);
				expect([name, id, r.status, await r.json()]).toEqual([
					name,
					id,
					404,
					{ fehler: 'nicht-gefunden' }
				]);
			}
		}
		const { id } = await neuerAnlass(admin.mitgliedId);
		const r = await postAnlassSenden(
			s.d,
			schicke(
				admin.konto,
				{ titel: ' ', text: 'x', auswahl: 'niemand', weg: 'brief' },
				{ id: String(id) }
			)
		);
		expect([r.status, await r.json()]).toEqual([
			400,
			{
				fehler: 'eingabe',
				felder: {
					titel: 'Bitte einen Titel mit höchstens 80 Zeichen angeben.',
					auswahl: 'Bitte die Empfänger wählen.',
					weg: 'Bitte einen Weg wählen.'
				}
			}
		]);
		expect(await anzahlEintraege()).toBe(vorher);
		expect(s.mails).toEqual([]);
		expect(s.pushes).toEqual([]);
	});

	test('FR-42: ein Konto, dem die Admin-Rolle entzogen wurde, bekommt 403', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['vorstand']);
		const { id } = await neuerAnlass(admin.mitgliedId);
		const ehemals = await bestaetigt(s, ['vorstand']);
		await db().delete(kontoRolle).where(eq(kontoRolle.kontoId, ehemals.kontoId));
		const alle = Object.entries(MITTEILUNG_ADMIN_SCHNITTSTELLEN);
		expect(alle).toHaveLength(9);
		for (const [name, fn] of alle) {
			const e = name.startsWith('get')
				? hole(ehemals.konto, { id: String(id) })
				: schicke(ehemals.konto, { ...NACHRICHT, auswahl: 'alle' }, { id: String(id) });
			const r = await fn(s.d, e);
			expect([name, r.status, await r.json()]).toEqual([name, 403, { fehler: 'kein-admin' }]);
		}
		expect(s.mails).toEqual([]);
	});

	test('BB-RR-05: Administration ohne Vorstand: liest nur den Verlauf eines Anlasses, sendet nichts', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['admin', 'vorstand']);
		const { id } = await neuerAnlass(admin.mitgliedId);
		const params = { id: String(id) };
		await mitAntwort(id, 'kommt');
		expect(
			(
				await postAnlassSenden(
					s.d,
					schicke(admin.konto, { ...NACHRICHT, auswahl: 'kommt' }, params)
				)
			).status
		).toBe(201);
		const administration = await bestaetigt(s, ['admin']);
		const verein = await getVereinMitteilungen(s.d, hole(administration.konto));
		expect([verein.status, await verein.json()]).toEqual([403, { fehler: 'kein-admin' }]);
		// Die Mitteilungen zu Anlässen ruhen mit den Anlässen im Bereich Mitglieder (Etappe 5).
		const anlass = await getAnlassMitteilungen(s.d, hole(administration.konto, params));
		expect(anlass.status).toBe(200);

		const vorher = await anzahlEintraege();
		const gesendet = s.mails.length;
		const body = { ...NACHRICHT, auswahl: 'alle' };
		for (const [name, r] of [
			[
				'postAnlassVorschau',
				await postAnlassVorschau(s.d, schicke(administration.konto, body, params))
			],
			[
				'postAnlassSenden',
				await postAnlassSenden(s.d, schicke(administration.konto, body, params))
			],
			['postVereinVorschau', await postVereinVorschau(s.d, schicke(administration.konto, body))],
			['postVereinSenden', await postVereinSenden(s.d, schicke(administration.konto, body))]
		] as const) {
			expect([name, r.status, await r.json()]).toEqual([name, 403, { fehler: 'kein-admin' }]);
		}
		expect(await anzahlEintraege()).toBe(vorher);
		expect(s.mails).toHaveLength(gesendet);
	});

	test('BB-RR-07, FR-42: Administration als Vorstand liest die Mitteilungen, senden 403 nur-ansehen', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['vorstand']);
		const { id } = await neuerAnlass(admin.mitgliedId);
		// Die Administration sieht Badibeach als Vorstand; ihre Sitzung trägt die Ansicht.
		const administration = await bestaetigt(s, ['admin']);
		await setzeAnsicht(db(), administration.konto.sitzungHash, 'vorstand');
		const inAnsicht = (await pruefeSitzung(db(), administration.konto.kennung, JETZT))!.konto;
		expect(inAnsicht.ansicht).toBe('vorstand');
		expect((await getVereinMitteilungen(s.d, hole(inAnsicht))).status).toBe(200);
		const vorher = await anzahlEintraege();
		const body = { ...NACHRICHT, auswahl: 'alle' };
		const params = { id: String(id) };
		for (const r of [
			await postAnlassSenden(s.d, schicke(inAnsicht, body, params)),
			await postVereinSenden(s.d, schicke(inAnsicht, body))
		]) {
			expect([r.status, await r.json()]).toEqual([403, { fehler: 'nur-ansehen' }]);
		}
		// Erste Schicht: der Riegel im Hook lässt die Anfrage gar nicht durch.
		for (const pfad of [
			`/api/admin/anlaesse/${id}/mitteilungen/senden`,
			'/api/admin/mitteilungen/senden'
		]) {
			const r = riegel('POST', pfad, 'vorstand');
			expect([pfad, r?.status, await r?.json()]).toEqual([pfad, 403, { fehler: 'nur-ansehen' }]);
		}
		expect(await anzahlEintraege()).toBe(vorher);
		expect(s.mails).toEqual([]);
	});

	test('BB-FR-11: Senden löscht keine alten Mitteilungen, der Verlauf zeigt alle', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['admin', 'vorstand']);
		const { id } = await neuerAnlass(admin.mitgliedId);
		await db().delete(mitteilung);
		const spaeter = new Date(JETZT.getTime() + 800 * TAG);
		const eintrag = (titel: string, alter: number, anlassId: number | null) => ({
			bezug: anlassId === null ? ('verein' as const) : ('anlass' as const),
			anlassId,
			absenderId: admin.mitgliedId,
			gesendetAm: new Date(spaeter.getTime() - alter),
			titel,
			text: 'Alt',
			auswahl: 'alle',
			weg: 'push' as const
		});
		await db()
			.insert(mitteilung)
			.values([
				eintrag('zwei Jahre, Verein', 730 * TAG, null),
				eintrag('zwei Jahre, Anlass', 730 * TAG, id),
				eintrag('jung, Anlass', TAG, id)
			]);
		const d = { ...s.d, jetzt: () => spaeter };
		const r = await postVereinSenden(
			d,
			schicke(admin.konto, { ...NACHRICHT, titel: 'Neu', auswahl: 'alle' })
		);
		expect(r.status).toBe(201);
		expect(await anzahlEintraege()).toBe(4);
		const verein = await (await getVereinMitteilungen(d, hole(admin.konto))).json();
		expect(verein.verlauf.map((e: { titel: string }) => e.titel)).toEqual([
			'Neu',
			'zwei Jahre, Verein'
		]);
		const anlass = await (
			await getAnlassMitteilungen(d, hole(admin.konto, { id: String(id) }))
		).json();
		expect(anlass.verlauf.map((e: { titel: string }) => e.titel)).toEqual([
			'jung, Anlass',
			'zwei Jahre, Anlass'
		]);
	});

	test('FR-43: Vorschau liefert Namen nach Nachname', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['admin', 'vorstand']);
		const { id } = await neuerAnlass(admin.mitgliedId);
		const zwahlen = await mitAntwort(id, 'kommt', { vorname: 'Anna', nachname: 'Zwahlen' });
		await mitAntwort(id, 'kommt', { vorname: 'Bernhard', rufname: 'Beat', nachname: 'Abt' });
		await mitAntwort(id, 'kommt', { vorname: 'Cleo', nachname: 'Meier' });
		await mitAntwort(id, 'kommt-nicht', { vorname: 'Dora', nachname: 'Bern' });
		await abo(zwahlen.kontoId);
		const vorher = await anzahlEintraege();
		const body = { ...NACHRICHT, auswahl: 'kommt' };
		const params = { id: String(id) };
		const r = await postAnlassVorschau(s.d, schicke(admin.konto, body, params));
		expect([r.status, await r.json()]).toEqual([
			200,
			{
				anzahl: 3,
				push: 1,
				mails: 2,
				nichtErreichbar: 0,
				namen: [
					{ rufname: 'Beat', vorname: 'Bernhard', nachname: 'Abt' },
					{ rufname: null, vorname: 'Cleo', nachname: 'Meier' },
					{ rufname: null, vorname: 'Anna', nachname: 'Zwahlen' }
				]
			}
		]);
		// Ohne VAPID zählt jeder als ohne Push.
		const o = await postAnlassVorschau({ ...s.d, push: null }, schicke(admin.konto, body, params));
		expect(await o.json()).toMatchObject({ anzahl: 3, push: 0, mails: 3 });
		// Die Vorschau schickt nichts und schreibt nichts.
		expect(s.pushes).toEqual([]);
		expect(s.mails).toEqual([]);
		expect(await anzahlEintraege()).toBe(vorher);
	});

	test('SI-05: nichts geloggt', async () => {
		// Push und Mail scheitern mit Fehlern, die Personendaten enthalten könnten.
		const s = baue({
			push: async () => {
				throw new Error('Push an test@example.org gescheitert');
			},
			mailer: async (n) => {
				throw new Error(`SMTP lehnt ${n.an} ab`);
			}
		});
		const admin = await bestaetigt(s, ['admin', 'vorstand']);
		const { id } = await neuerAnlass(admin.mitgliedId);
		const m = await mitAntwort(id, 'kommt');
		await abo(m.kontoId);
		const r = await postAnlassSenden(
			s.d,
			schicke(admin.konto, { ...NACHRICHT, auswahl: 'kommt' }, { id: String(id) })
		);
		expect([r.status, await r.json()]).toEqual([
			201,
			{ push: 0, mails: 0, ersatzMails: 0, nichtErreichbar: 1 }
		]);
		// Die Prüfung, dass nichts geloggt wurde, macht afterEach.
	});
});

describe('Wege und Empfänger einer Mitteilung an den Verein (Verwaltung)', () => {
	test('BB-FR-12: an den Verein nur an alle, eine Rolle wird abgewiesen', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['vorstand']);
		const vorher = await anzahlEintraege();
		for (const auswahl of ['rolle-admin', 'rolle-vorstand', 'rolle-xyz'])
			for (const [art, fn] of Object.entries({ postVereinVorschau, postVereinSenden })) {
				const r = await fn(s.d, schicke(admin.konto, { ...NACHRICHT, auswahl }));
				expect([auswahl, art, r.status, await r.json()]).toEqual([
					auswahl,
					art,
					400,
					{ fehler: 'eingabe', felder: { auswahl: FELD_MELDUNG.auswahl } }
				]);
			}
		expect(s.mails).toEqual([]);
		expect(await anzahlEintraege()).toBe(vorher);
	});

	test('BB-FR-12: kein Versand speichert die Mitteilung, schickt nichts, zählt nichts', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['vorstand']);
		await abo(admin.kontoId);
		const body = { ...NACHRICHT, titel: `Still ${randomUUID().slice(0, 8)}`, auswahl: 'alle' };
		const kein = { ...body, weg: 'kein-versand' };
		const v = await postVereinVorschau(s.d, schicke(admin.konto, kein));
		expect([v.status, await v.json()]).toEqual([
			200,
			{ anzahl: 0, push: 0, mails: 0, nichtErreichbar: 0, namen: [] }
		]);
		const r = await postVereinSenden(s.d, schicke(admin.konto, kein));
		expect([r.status, await r.json()]).toEqual([
			201,
			{ push: 0, mails: 0, ersatzMails: 0, nichtErreichbar: 0 }
		]);
		expect(s.pushes).toEqual([]);
		expect(s.mails).toEqual([]);
		const verlauf = await (await getVereinMitteilungen(s.d, hole(admin.konto))).json();
		expect(verlauf.verlauf.filter((e: { titel: string }) => e.titel === body.titel)).toEqual([
			expect.objectContaining({ weg: 'kein-versand', push: 0, mails: 0, nichtErreichbar: 0 })
		]);
	});

	test('BB-FR-12: zu einem Anlass gibt es kein «kein Versand»', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['admin', 'vorstand']);
		const { id } = await neuerAnlass(admin.mitgliedId);
		const r = await postAnlassSenden(
			s.d,
			schicke(
				admin.konto,
				{ ...NACHRICHT, auswahl: 'alle', weg: 'kein-versand' },
				{ id: String(id) }
			)
		);
		expect([r.status, await r.json()]).toEqual([
			400,
			{ fehler: 'eingabe', felder: { weg: FELD_MELDUNG.weg } }
		]);
	});

	test('BB-FR-12: die vier Wege an den Verein, je Mitglied mit und ohne Push', async () => {
		// Frühere Tests hinterlassen weitere Mitglieder: geprüft wird an diesen zwei.
		const s = baue();
		const admin = await bestaetigt(s, ['vorstand']);
		const mitPush = await legeMitgliedAn(db(), { nachname: 'Pushwerth' });
		const ohnePush = await legeMitgliedAn(db(), { nachname: 'Mailinger' });
		await abo(mitPush.kontoId);
		const erwartet = {
			'kein-versand': { push: 0, mailsAnMitPush: false, mailsAnOhne: false },
			push: { push: 1, mailsAnMitPush: false, mailsAnOhne: false },
			'push-sonst-mail': { push: 1, mailsAnMitPush: false, mailsAnOhne: true },
			'push-und-mail': { push: 1, mailsAnMitPush: true, mailsAnOhne: true }
		};
		for (const [weg, e] of Object.entries(erwartet)) {
			s.pushes.length = 0;
			s.mails.length = 0;
			const r = await postVereinSenden(
				s.d,
				schicke(admin.konto, { ...NACHRICHT, titel: weg, auswahl: 'alle', weg })
			);
			expect([weg, r.status]).toEqual([weg, 201]);
			const z = await r.json();
			const an = s.mails.map((m) => m.an);
			expect([weg, z.push > 0]).toEqual([weg, e.push > 0]);
			expect([weg, an.includes(mitPush.email)]).toEqual([weg, e.mailsAnMitPush]);
			expect([weg, an.includes(ohnePush.email)]).toEqual([weg, e.mailsAnOhne]);
			if (weg === 'kein-versand') expect(s.pushes).toEqual([]);
		}
	});
});

describe('Mitteilungen ändern, anheften und löschen (Verwaltung)', () => {
	/** Eine Mitteilung an den Verein, per Push verschickt; gibt ihre Id zurück. */
	async function gesendet(s: ReturnType<typeof baue>, konto: AngemeldetesKonto) {
		const titel = `Gesendet ${randomUUID().slice(0, 8)}`;
		const r = await postVereinSenden(
			s.d,
			schicke(konto, { ...NACHRICHT, titel, auswahl: 'alle', weg: 'push-und-mail' })
		);
		expect(r.status).toBe(201);
		const [z] = await db().select().from(mitteilung).where(eq(mitteilung.titel, titel));
		s.pushes.length = 0;
		s.mails.length = 0;
		return z;
	}

	const zeile = async (id: number) =>
		(await db().select().from(mitteilung).where(eq(mitteilung.id, id)))[0];

	test('BB-FR-10, BB-FR-12: Ändern und Anheften verschicken nichts neu', async () => {
		const s = baue();
		const vorstand = await bestaetigt(s, ['vorstand']);
		await abo(vorstand.kontoId);
		const z = await gesendet(s, vorstand.konto);
		const params = { id: String(z.id) };

		const r = await postVereinAendern(
			s.d,
			schicke(vorstand.konto, { titel: ' Neuer Titel ', text: 'Neuer Text' }, params)
		);
		expect([r.status, await r.json()]).toEqual([200, {}]);
		const a = await postVereinAnheften(s.d, schicke(vorstand.konto, { angeheftet: true }, params));
		expect([a.status, await a.json()]).toEqual([200, {}]);

		expect(await zeile(z.id)).toMatchObject({
			titel: 'Neuer Titel',
			text: 'Neuer Text',
			angeheftet: true,
			geaendertAm: JETZT,
			push: z.push,
			mails: z.mails
		});
		expect(s.pushes).toEqual([]);
		expect(s.mails).toEqual([]);
	});

	test('BB-FR-10: Löschen nach Rückfrage entfernt die Mitteilung, danach 404', async () => {
		const s = baue();
		const vorstand = await bestaetigt(s, ['vorstand']);
		const z = await gesendet(s, vorstand.konto);
		const params = { id: String(z.id) };
		const r = await postVereinLoeschen(s.d, schicke(vorstand.konto, {}, params));
		expect([r.status, await r.json()]).toEqual([200, {}]);
		expect(await zeile(z.id)).toBeUndefined();
		for (const [name, fn, body] of [
			['ändern', postVereinAendern, { titel: 'T', text: 'T' }],
			['anheften', postVereinAnheften, { angeheftet: true }],
			['löschen', postVereinLoeschen, {}]
		] as const) {
			const n = await fn(s.d, schicke(vorstand.konto, body, params));
			expect([name, n.status, await n.json()]).toEqual([name, 404, { fehler: 'nicht-gefunden' }]);
		}
		const kaputt = await postVereinLoeschen(s.d, schicke(vorstand.konto, {}, { id: 'abc' }));
		expect(kaputt.status).toBe(404);
	});

	test('BB-FR-10: falsche Angaben 400 mit Feldern, nichts geändert', async () => {
		const s = baue();
		const vorstand = await bestaetigt(s, ['vorstand']);
		const z = await gesendet(s, vorstand.konto);
		const params = { id: String(z.id) };
		const r = await postVereinAendern(
			s.d,
			schicke(vorstand.konto, { titel: '', text: 'a'.repeat(2001) }, params)
		);
		expect([r.status, await r.json()]).toEqual([
			400,
			{ fehler: 'eingabe', felder: { titel: FELD_MELDUNG.titel, text: FELD_MELDUNG.text } }
		]);
		for (const angeheftet of ['ja', 1, null, undefined]) {
			const a = await postVereinAnheften(s.d, schicke(vorstand.konto, { angeheftet }, params));
			expect([String(angeheftet), a.status]).toEqual([String(angeheftet), 400]);
		}
		expect(await zeile(z.id)).toMatchObject({
			titel: z.titel,
			angeheftet: false,
			geaendertAm: null
		});
	});

	test('BB-FR-10: Mitteilungen zu einem Anlass lassen sich hier nicht pflegen', async () => {
		const s = baue();
		const admin = await bestaetigt(s, ['admin', 'vorstand']);
		const { id } = await neuerAnlass(admin.mitgliedId);
		await mitAntwort(id, 'kommt');
		const titel = `Anlass ${randomUUID().slice(0, 8)}`;
		await postAnlassSenden(
			s.d,
			schicke(admin.konto, { ...NACHRICHT, titel, auswahl: 'kommt' }, { id: String(id) })
		);
		const [z] = await db().select().from(mitteilung).where(eq(mitteilung.titel, titel));
		const params = { id: String(z.id) };
		for (const [fn, body] of [
			[postVereinAendern, { titel: 'T', text: 'T' }],
			[postVereinAnheften, { angeheftet: true }],
			[postVereinLoeschen, {}]
		] as const) {
			expect((await fn(s.d, schicke(admin.konto, body, params))).status).toBe(404);
		}
		expect(await zeile(z.id)).toMatchObject({ titel, angeheftet: false });
	});

	test('BB-RR-05: nur der Vorstand pflegt; Administration und Mitglied bekommen 403', async () => {
		const s = baue();
		const vorstand = await bestaetigt(s, ['vorstand']);
		const z = await gesendet(s, vorstand.konto);
		const params = { id: String(z.id) };
		const administration = await bestaetigt(s, ['admin']);
		const mitglied = await legeMitgliedAn(db());
		const ohneRolle = await einloggen(mitglied.kontoId);
		for (const konto of [administration.konto, ohneRolle])
			for (const [name, fn, body] of [
				['ändern', postVereinAendern, { titel: 'T', text: 'T' }],
				['anheften', postVereinAnheften, { angeheftet: true }],
				['löschen', postVereinLoeschen, {}]
			] as const) {
				const r = await fn(s.d, schicke(konto, body, params));
				expect([name, r.status, await r.json()]).toEqual([name, 403, { fehler: 'kein-admin' }]);
			}
		expect(await zeile(z.id)).toMatchObject({ titel: z.titel, angeheftet: false });
	});

	test('BB-RR-07: in der Ansicht als Vorstand pflegt die Administration nichts', async () => {
		const s = baue();
		const vorstand = await bestaetigt(s, ['vorstand']);
		const z = await gesendet(s, vorstand.konto);
		const administration = await bestaetigt(s, ['admin']);
		await setzeAnsicht(db(), administration.konto.sitzungHash, 'vorstand');
		const inAnsicht = (await pruefeSitzung(db(), administration.konto.kennung, JETZT))!.konto;
		const params = { id: String(z.id) };
		const r = await postVereinLoeschen(s.d, schicke(inAnsicht, {}, params));
		expect([r.status, await r.json()]).toEqual([403, { fehler: 'nur-ansehen' }]);
		for (const pfad of [
			`/api/admin/mitteilungen/${z.id}`,
			`/api/admin/mitteilungen/${z.id}/anheften`,
			`/api/admin/mitteilungen/${z.id}/loeschen`
		]) {
			const g = riegel('POST', pfad, 'vorstand');
			expect([pfad, g?.status]).toEqual([pfad, 403]);
		}
		expect(await zeile(z.id)).toBeDefined();
	});
});
