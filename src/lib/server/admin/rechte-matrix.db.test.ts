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

// Schreibende Schnittstellen, die die Administration benutzen darf: Rollen vergeben, die eigene
// Bestätigung der Verwaltung (SI-08) und die «Ansicht als …» seiner Sitzung.
const ERLAUBT_FUER_ADMIN: readonly string[] = [
	'postRolleVergeben',
	'postRolleEntziehen',
	'postZugang',
	'postZugangCode',
	'postAnsicht',
	'postAnsichtBeenden'
];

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

describe('Rechte je Bereich (Regeln 2, 3, 4, 7)', () => {
	test('Administration: jede schreibende Schnittstelle ausser Rollen → 403 kein-recht', async () => {
		const s = baue();
		// Zuerst angelegt: Mitglied und Anlass tragen dieselbe Nummer. So zielt jede
		// Schnittstelle auf etwas Bestehendes, und ein Durchlassen fiele an den Zeilen auf.
		const ziel = await legeMitgliedAn(db());
		await einloggen(ziel.kontoId);
		const mitgliederAdmin = await bestaetigt(s, ['vorstand']);
		const a = await postAdminAnlaesse(
			s.d,
			ereignis({
				konto: mitgliederAdmin.konto,
				body: {
					titel: 'GV Erfunden',
					beginn: '2027-03-19T19:30',
					ort: 'Clubhaus',
					einladung: 'Traktanden',
					anmeldeschluss: '2027-03-16T23:59'
				}
			})
		);
		expect(a.status).toBe(201);
		const ids = [ziel.mitgliedId, (await a.json()).id];
		expect(new Set(ids).size).toBe(1);
		const id = String(ids[0]);

		const administration = await bestaetigt(s, ['admin']);
		// Alle Listen der Verwaltung (`tests/hilfen/verwaltungs-listen.ts`). Schreibend ist alles, was
		// nicht liest: Auch ein künftiges delete… oder put… fällt hier auf.
		const schreibende = Object.entries(alleVerwaltung()).filter(
			([name]) => !name.startsWith('get') && !ERLAUBT_FUER_ADMIN.includes(name)
		);
		const namen = schreibende.map(([name]) => name);
		for (const n of [
			'postAustritt',
			'postWiedereintritt',
			'postLoeschen',
			'postLoeschenRueckgaengig'
		]) {
			expect(namen).toContain(n);
		}
		expect(schreibende.length).toBeGreaterThanOrEqual(17);
		const vorher = await zeilen();
		for (const [name, fn] of schreibende) {
			const r = await fn(s.d, ereignis({ konto: administration.konto, body: {}, params: { id } }));
			expect([name, r.status, await r.json()]).toEqual([name, 403, { fehler: 'kein-recht' }]);
		}
		expect(await zeilen()).toEqual(vorher);
		expect(s.d.hinweis).not.toHaveBeenCalled();
		expect(s.d.push).not.toHaveBeenCalled();
		expect(s.d.mailer).not.toHaveBeenCalled();
	});

	test('Administration: Rolle vergeben und entziehen bleibt erlaubt', async () => {
		const s = baue();
		const administration = await bestaetigt(s, ['admin']);
		const ziel = await legeMitgliedAn(db());
		const body = { mitgliedId: ziel.mitgliedId, rolle: 'vorstand' };
		for (const fn of [postRolleVergeben, postRolleEntziehen]) {
			const r = await fn(s.d, ereignis({ konto: administration.konto, body }));
			expect([r.status, await r.json()]).toEqual([200, {}]);
		}
	});

	test('Vorstand: Rolle vergeben und entziehen → 403 kein-admin, nichts geändert', async () => {
		const s = baue();
		// Gelöscht, damit die Rolle nicht in der Übersicht von «getRollen» landet (eigene Datenbank).
		const ziel = await legeMitgliedAn(db(), { status: 'geloescht', rollen: ['vorstand'] });
		for (const rollen of [['vorstand']] as const) {
			const k = await bestaetigt(s, [...rollen]);
			const vergeben = await postRolleVergeben(
				s.d,
				ereignis({ konto: k.konto, body: { mitgliedId: ziel.mitgliedId, rolle: 'admin' } })
			);
			const entziehen = await postRolleEntziehen(
				s.d,
				ereignis({ konto: k.konto, body: { mitgliedId: ziel.mitgliedId, rolle: 'vorstand' } })
			);
			for (const r of [vergeben, entziehen]) {
				expect([rollen[0], r.status, await r.json()]).toEqual([
					rollen[0],
					403,
					{ fehler: 'kein-admin' }
				]);
			}
			const liste = await getRollen(s.d, hole(k.konto));
			expect([liste.status, await liste.json()]).toEqual([403, { fehler: 'kein-admin' }]);
		}
		expect(await ladeRollen(db(), ziel.kontoId)).toEqual(['vorstand']);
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

	test('Administration liest Mitglieder, Verlauf, Anlässe, Mitteilungen → 200', async () => {
		const s = baue();
		const administration = await bestaetigt(s, ['admin']);
		const ziel = await legeMitgliedAn(db(), { nachname: 'Lesbar' });
		const anlassId = String(
			await legeAnlassAn(db(), ziel.mitgliedId, {
				titel: 'GV Erfunden',
				beginn: new Date('2027-03-19T18:30:00Z'),
				ort: 'Clubhaus',
				einladung: '',
				anmeldeschluss: new Date('2027-03-16T22:59:00Z')
			})
		);
		const antworten = [
			await getMitglieder(s.d, hole(administration.konto)),
			await getMitglied(
				s.d,
				hole(administration.konto, { params: { id: String(ziel.mitgliedId) } })
			),
			await getVerlauf(s.d, hole(administration.konto)),
			await ADMIN_SCHNITTSTELLEN.getFairgate(s.d, hole(administration.konto)),
			await ANLASS_ADMIN_SCHNITTSTELLEN.getAdminAnlaesse(s.d, hole(administration.konto)),
			await getRollen(s.d, hole(administration.konto)),
			await MITTEILUNG_ADMIN_SCHNITTSTELLEN.getVereinMitteilungen(s.d, hole(administration.konto)),
			await MITTEILUNG_ADMIN_SCHNITTSTELLEN.getAnlassMitteilungen(
				s.d,
				hole(administration.konto, { params: { id: anlassId } })
			)
		];
		expect(antworten.map((r) => r.status)).toEqual(Array(antworten.length).fill(200));
		expect(antworten).toHaveLength(8);
		const liste = (await antworten[0].json()) as { id: number }[];
		expect(liste.map((z) => z.id)).toContain(ziel.mitgliedId);
	});

	test('Unbestätigt: lesbarer Bereich → unbestaetigt vor kein-recht; fremder Bereich → kein-admin', async () => {
		const s = baue();
		const administration = await einloggen(
			(await legeMitgliedAn(db(), { rollen: ['admin'] })).kontoId
		);
		const mitglieder = await einloggen(
			(await legeMitgliedAn(db(), { rollen: ['vorstand'] })).kontoId
		);
		const faelle: [string, AngemeldetesKonto, number, string][] = [
			['postMitglieder', administration, 403, 'unbestaetigt'],
			['getRollen', administration, 403, 'unbestaetigt'],
			['postMitglieder', mitglieder, 403, 'unbestaetigt'],
			['getRollen', mitglieder, 403, 'kein-admin'],
			['postVereinSenden', administration, 403, 'unbestaetigt'],
			['getVereinMitteilungen', administration, 403, 'unbestaetigt'],
			['postVereinSenden', mitglieder, 403, 'unbestaetigt'],
			['getVereinMitteilungen', mitglieder, 403, 'unbestaetigt']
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
