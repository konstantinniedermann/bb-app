import { count } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { ereignis } from '../../../../tests/hilfen/anfrage.ts';
import {
	legeEigeneDatenbankAn,
	type EigeneDatenbank
} from '../../../../tests/hilfen/eigene-datenbank.ts';
import { legeMitgliedAn } from '../../../../tests/hilfen/mitglieder.ts';
import { alleVerwaltung } from '../../../../tests/hilfen/verwaltungs-listen.ts';
import type { Db } from '../db/index.ts';
import { aenderung, anlass, mitglied, mitteilung, sitzung } from '../db/schema.ts';
import { erstelleBremsen } from '../login/bremse.ts';
import { erstelleSitzung, pruefeSitzung, type AngemeldetesKonto } from '../login/sitzung.ts';
import { MITTEILUNG_ADMIN_SCHNITTSTELLEN } from '../mitteilung/verwaltung-schnittstellen.ts';
import type { MitteilungAdminDienste } from '../mitteilung/typen.ts';
import { legeAnlassAn } from '../anlass/anlaesse.ts';
import {
	ANLASS_ADMIN_SCHNITTSTELLEN,
	postAdminAnlaesse
} from '../anlass/verwaltung-schnittstellen.ts';
import { ROLLEN, ladeRollen } from './rollen.ts';
import {
	ADMIN_SCHNITTSTELLEN,
	getMitglied,
	getAuskunft,
	getMitglieder,
	getRollen,
	getVerlauf,
	postRolleEntziehen,
	postRolleVergeben
} from './schnittstellen.ts';
import type { AdminDienste } from './rechte.ts';
import { erstelleZugangDienst } from './zugang.ts';

// Die Zeilenzahlen sind global; darum eine eigene Datenbank statt der gemeinsamen.
let eigene: EigeneDatenbank | undefined;
const db = (): Db => eigene!.db;

beforeAll(async () => {
	eigene = await legeEigeneDatenbankAn('rechte_matrix');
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

const start = new Date('2026-11-02T12:00:00Z');

function baue() {
	const post: { text: string }[] = [];
	const zugang = erstelleZugangDienst({
		db: db(),
		schluessel: 'x'.repeat(40),
		kontakt: 'kontakt@example.org',
		mailer: async (n) => {
			post.push(n);
		},
		bremsen: erstelleBremsen(),
		jetzt: () => start
	});
	// Mit Push und Mailer der Mitteilungen; beide dürfen hier nie aufgerufen werden.
	const d: MitteilungAdminDienste = {
		db: db(),
		zugang,
		hinweis: vi.fn<AdminDienste['hinweis']>(async () => {}),
		jetzt: () => start,
		push: vi.fn<NonNullable<MitteilungAdminDienste['push']>>(async () => 'ok'),
		mailer: vi.fn<MitteilungAdminDienste['mailer']>(async () => {}),
		adresse: 'https://badibeach.example.org',
		kontakt: 'kontakt@example.org'
	};
	return { d, post };
}

async function einloggen(kontoId: number): Promise<AngemeldetesKonto> {
	const kennung = await erstelleSitzung(db(), kontoId, start);
	return (await pruefeSitzung(db(), kennung, start))!.konto;
}

async function bestaetigt(s: ReturnType<typeof baue>, rollen: string[]) {
	const m = await legeMitgliedAn(db(), { rollen });
	const konto = await einloggen(m.kontoId);
	await (
		await s.d.zugang.fordereCodeAn(konto)
	).arbeit;
	expect(await s.d.zugang.bestaetige(konto, s.post.at(-1)!.text.slice(0, 6))).toBe('ok');
	return { ...m, konto };
}

const hole = (konto: AngemeldetesKonto, extra: { params?: Record<string, string> } = {}) =>
	ereignis({ method: 'GET', konto, ...extra });

async function zeilen() {
	const n = async (t: typeof mitglied | typeof anlass | typeof mitteilung) =>
		(await db().select({ n: count() }).from(t))[0].n;
	const [aenderungen] = await db().select({ n: count() }).from(aenderung);
	const [sitzungen] = await db().select({ n: count() }).from(sitzung);
	const klassierungen = await db()
		.select({ id: mitglied.id, klassierung: mitglied.klassierung })
		.from(mitglied);
	return {
		mitglied: await n(mitglied),
		anlass: await n(anlass),
		mitteilung: await n(mitteilung),
		aenderung: aenderungen.n,
		sitzung: sitzungen.n,
		klassierung: klassierungen
	};
}

describe('Rechte je Bereich (Matrix «Wer darf was» von Badibeach)', () => {
	test('BB-RR-05: Administration: Mitteilungen senden und den Verlauf an den Verein lesen → 403 kein-admin, nichts geändert', async () => {
		const s = baue();
		const ziel = await legeMitgliedAn(db());
		const administration = await bestaetigt(s, ['admin']);
		const anlassId = String(
			await legeAnlassAn(db(), ziel.mitgliedId, {
				titel: 'GV Erfunden',
				beginn: new Date('2027-03-19T18:30:00Z'),
				ort: 'Clubhaus',
				einladung: '',
				anmeldeschluss: new Date('2027-03-16T22:59:00Z')
			})
		);
		const body = { titel: 'Erfunden', text: 'Text', auswahl: 'alle', weg: 'push' };
		const vorher = await zeilen();
		// Nur den Verlauf eines Anlasses liest die Administration (ruht mit den Anlässen, Etappe 5).
		const eintraege = Object.entries(MITTEILUNG_ADMIN_SCHNITTSTELLEN).filter(
			([name]) => name !== 'getAnlassMitteilungen'
		);
		expect(eintraege).toHaveLength(8);
		for (const [name, fn] of eintraege) {
			const lesend = name.startsWith('get');
			const r = await fn(
				s.d,
				ereignis({
					method: lesend ? 'GET' : 'POST',
					konto: administration.konto,
					body: lesend ? undefined : body,
					params: { id: anlassId }
				})
			);
			expect([name, r.status, await r.json()]).toEqual([name, 403, { fehler: 'kein-admin' }]);
		}
		expect(await zeilen()).toEqual(vorher);
		expect(s.d.push).not.toHaveBeenCalled();
		expect(s.d.mailer).not.toHaveBeenCalled();
	});

	test('BB-RR-05, BB-A-ROLLE-04: Vorstand: jede Schnittstelle der Mitglieder und Rollen → 403 kein-admin, nichts geändert', async () => {
		const s = baue();
		const ziel = await legeMitgliedAn(db());
		await einloggen(ziel.kontoId);
		const vorstand = await bestaetigt(s, ['vorstand']);
		// Zugang und «Ansicht als …» prüfen selbst (rechte.ts); alles andere läuft über Bereiche.
		const selbst = [
			'getZugang',
			'postZugang',
			'postZugangCode',
			'postAnsicht',
			'postAnsichtBeenden'
		];
		const eintraege = Object.entries({
			...ADMIN_SCHNITTSTELLEN,
			...ANLASS_ADMIN_SCHNITTSTELLEN,
			...MITTEILUNG_ADMIN_SCHNITTSTELLEN
		}).filter(
			([name]) =>
				!selbst.includes(name) &&
				!(name in MITTEILUNG_ADMIN_SCHNITTSTELLEN && name !== 'getAnlassMitteilungen')
		);
		expect(eintraege.length).toBeGreaterThanOrEqual(25);
		const id = String(ziel.mitgliedId);
		const vorher = await zeilen();
		for (const [name, fn] of eintraege) {
			const lesend = name.startsWith('get');
			const r = await fn(
				s.d,
				ereignis({
					method: lesend ? 'GET' : 'POST',
					konto: vorstand.konto,
					body: lesend ? undefined : { mitgliedId: ziel.mitgliedId, rolle: 'admin' },
					params: { id }
				})
			);
			expect([name, r.status, await r.json()]).toEqual([name, 403, { fehler: 'kein-admin' }]);
		}
		expect(await zeilen()).toEqual(vorher);
		expect(await ladeRollen(db(), ziel.kontoId)).toEqual([]);
		expect(s.d.hinweis).not.toHaveBeenCalled();
	});

	test('BB-RR-05, BB-A-ROLLE-03: Administration schreibt im Bereich Mitglieder und vergibt Rollen', async () => {
		const s = baue();
		const administration = await bestaetigt(s, ['admin']);
		const anlass = await postAdminAnlaesse(
			s.d,
			ereignis({
				konto: administration.konto,
				body: {
					titel: 'GV Erfunden',
					beginn: '2027-03-19T19:30',
					ort: 'Clubhaus',
					einladung: 'Traktanden',
					anmeldeschluss: '2027-03-16T23:59'
				}
			})
		);
		expect(anlass.status).toBe(201);
		const ziel = await legeMitgliedAn(db());
		const body = { mitgliedId: ziel.mitgliedId, rolle: 'vorstand' };
		for (const fn of [postRolleVergeben, postRolleEntziehen]) {
			const r = await fn(s.d, ereignis({ konto: administration.konto, body }));
			expect([r.status, await r.json()]).toEqual([200, {}]);
		}
	});

	test('Administration liest die Auskunft → 200', async () => {
		const s = baue();
		const administration = await bestaetigt(s, ['admin']);
		const ziel = await legeMitgliedAn(db());
		const r = await getAuskunft(
			s.d,
			hole(administration.konto, { params: { id: String(ziel.mitgliedId) } })
		);
		expect(r.status).toBe(200);
		expect(((await r.json()) as { status: string }).status).toBe('aktiv');
	});

	test('BB-RR-05: Administration liest Mitglieder, Verlauf, Für ClubDesk, Anlässe, Rollen → 200', async () => {
		const s = baue();
		const administration = await bestaetigt(s, ['admin']);
		const ziel = await legeMitgliedAn(db(), { nachname: 'Lesbar' });
		const antworten = [
			await getMitglieder(s.d, hole(administration.konto)),
			await getMitglied(
				s.d,
				hole(administration.konto, { params: { id: String(ziel.mitgliedId) } })
			),
			await getVerlauf(s.d, hole(administration.konto)),
			await ADMIN_SCHNITTSTELLEN.getFairgate(s.d, hole(administration.konto)),
			await ADMIN_SCHNITTSTELLEN.getEinladungen(s.d, hole(administration.konto)),
			await ANLASS_ADMIN_SCHNITTSTELLEN.getAdminAnlaesse(s.d, hole(administration.konto)),
			await getRollen(s.d, hole(administration.konto))
		];
		expect(antworten.map((r) => r.status)).toEqual(Array(antworten.length).fill(200));
		const liste = (await antworten[0].json()) as { id: number }[];
		expect(liste.map((z) => z.id)).toContain(ziel.mitgliedId);
	});

	test('BB-RR-05: Vorstand liest die Mitteilungen an den Verein → 200', async () => {
		const s = baue();
		const vorstand = await bestaetigt(s, ['vorstand']);
		const r = await MITTEILUNG_ADMIN_SCHNITTSTELLEN.getVereinMitteilungen(
			s.d,
			hole(vorstand.konto)
		);
		expect(r.status).toBe(200);
	});

	test('BB-RR-06: Unbestätigt: eigener Bereich → unbestaetigt; fremder Bereich → kein-admin', async () => {
		const s = baue();
		const administration = await einloggen(
			(await legeMitgliedAn(db(), { rollen: ['admin'] })).kontoId
		);
		const vorstand = await einloggen(
			(await legeMitgliedAn(db(), { rollen: ['vorstand'] })).kontoId
		);
		const faelle: [string, AngemeldetesKonto, number, string][] = [
			['postMitglieder', administration, 403, 'unbestaetigt'],
			['getRollen', administration, 403, 'unbestaetigt'],
			['postVereinSenden', administration, 403, 'kein-admin'],
			['getVereinMitteilungen', administration, 403, 'kein-admin'],
			['postMitglieder', vorstand, 403, 'kein-admin'],
			['getRollen', vorstand, 403, 'kein-admin'],
			['postVereinSenden', vorstand, 403, 'unbestaetigt'],
			['getVereinMitteilungen', vorstand, 403, 'unbestaetigt']
		];
		const alle = alleVerwaltung();
		for (const [name, konto, status, fehler] of faelle) {
			const fn = alle[name];
			const r = await fn(
				s.d,
				ereignis({ method: name.startsWith('get') ? 'GET' : 'POST', body: {}, konto })
			);
			expect([name, r.status, await r.json()]).toEqual([name, status, { fehler }]);
		}
	});

	test('getRollen listet alle Inhaber mit Stand, ohne Gelöschte (#96)', async () => {
		const s = baue();
		const administration = await bestaetigt(s, ['admin']);
		const aktiv = await legeMitgliedAn(db(), {
			vorname: 'Lia',
			nachname: 'Zuletzt',
			rollen: ['admin', 'vorstand']
		});
		const auchAktiv = await legeMitgliedAn(db(), {
			vorname: 'Lou',
			nachname: 'Anfang',
			rollen: ['vorstand']
		});
		const gesperrt = await legeMitgliedAn(db(), {
			vorname: 'Gil',
			nachname: 'Gesperrt',
			gesperrt: true,
			rollen: ['admin', 'vorstand']
		});
		const ausgetreten = await legeMitgliedAn(db(), {
			vorname: 'Ava',
			nachname: 'Mitte',
			status: 'ausgetreten',
			rollen: ['vorstand']
		});
		const vorgemerkt = await legeMitgliedAn(db(), {
			vorname: 'Vik',
			nachname: 'Vorher',
			status: 'vorgemerkt',
			rollen: ['vorstand']
		});
		const geloescht = await legeMitgliedAn(db(), { status: 'geloescht', rollen: ['vorstand'] });

		const r = await getRollen(s.d, hole(administration.konto));
		expect(r.status).toBe(200);
		expect(r.headers.get('cache-control')).toBe('no-store');
		const liste = (await r.json()) as {
			rolle: string;
			mitglieder: { id: number; name: string; stand: string }[];
		}[];
		expect(liste.map((z) => z.rolle)).toEqual([...ROLLEN]);
		// Andere Tests dieser Datei legen Inhaber derselben Rollen an: nur die eigenen Mitglieder zählen.
		const eigene = [aktiv, auchAktiv, gesperrt, ausgetreten, vorgemerkt].map((m) => m.mitgliedId);
		const von = (rolle: string) =>
			liste.find((z) => z.rolle === rolle)!.mitglieder.filter((m) => eigene.includes(m.id));
		// Nach Nachname, wie die Mitgliederliste; nur Nummer, Name und Stand, keine Kontaktdaten.
		// Ausgetretene, Vorgemerkte und Gesperrte stehen da, damit man ihre Rollen entziehen kann.
		expect(von('vorstand')).toEqual([
			{ id: auchAktiv.mitgliedId, name: 'Anfang, Lou', stand: 'aktiv' },
			{ id: gesperrt.mitgliedId, name: 'Gesperrt, Gil', stand: 'gesperrt' },
			{ id: ausgetreten.mitgliedId, name: 'Mitte, Ava', stand: 'ausgetreten' },
			{ id: vorgemerkt.mitgliedId, name: 'Vorher, Vik', stand: 'vorgemerkt' },
			{ id: aktiv.mitgliedId, name: 'Zuletzt, Lia', stand: 'aktiv' }
		]);
		expect(von('admin').map((m) => m.id)).toEqual([gesperrt.mitgliedId, aktiv.mitgliedId]);
		expect(liste.find((z) => z.rolle === 'admin')!.mitglieder.map((m) => m.id)).toContain(
			administration.mitgliedId
		);
		const alleIds = liste.flatMap((z) => z.mitglieder.map((m) => m.id));
		expect(alleIds).not.toContain(geloescht.mitgliedId);
		for (const m of liste.flatMap((z) => z.mitglieder)) {
			expect(Object.keys(m).sort()).toEqual(['id', 'name', 'stand']);
		}
	});
});
