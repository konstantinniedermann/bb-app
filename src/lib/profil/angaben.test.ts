import { describe, expect, it } from 'vitest';
import {
	MELDUNG_PROFIL,
	bestaetigeWechsel,
	codeEingabeFehler,
	emailEingabeFehler,
	ladeAngaben,
	ladeKontakt,
	ladeProfil,
	speichereRufname,
	starteWechsel,
	type ProfilAngaben
} from './angaben.ts';
import { holer, json, ungeprueft } from '../../../tests/hilfen/abruf.ts';

const unlesbar = (status: number) => new Response('kein JSON', { status });

const LEA: ProfilAngaben = {
	mitgliedernummer: '1042',
	vorname: 'Lea',
	nachname: 'Beispiel',
	email: 'lea.beispiel@example.org'
};

describe('A-KONTO-01: eigene Angaben laden', () => {
	it('liefert die Angaben aus GET /api/profil', async () => {
		const { aufrufe, holen } = holer(json(200, { angaben: LEA }));
		expect(await ladeAngaben(holen)).toEqual(LEA);
		expect(aufrufe).toEqual([{ pfad: '/api/profil', init: { method: 'GET' } }]);
	});

	it('401 → null', async () => {
		expect(await ladeAngaben(holer(json(401, { fehler: 'abgemeldet' })).holen)).toBeNull();
	});

	it('Netzfehler → null', async () => {
		expect(await ladeAngaben(holer(new TypeError('offline')).holen)).toBeNull();
	});

	it('Kontakt aus /api/kontakt, bei Störung null', async () => {
		expect(await ladeKontakt(holer(json(200, { kontakt: 'K' })).holen)).toBe('K');
		expect(await ladeKontakt(holer(json(500, {})).holen)).toBeNull();
	});

	it('BB-A-PROFIL-01: das Profil hat Angaben und Rufname, keine Klassierung', async () => {
		const { aufrufe, holen } = holer(
			json(200, { angaben: LEA, rufname: 'Lea', klassierung: 'R5' })
		);
		expect(await ladeProfil(holen)).toEqual({ angaben: LEA, rufname: 'Lea' });
		expect(aufrufe).toEqual([{ pfad: '/api/profil', init: { method: 'GET' } }]);
		expect(await ladeProfil(holer(json(200, { angaben: LEA })).holen)).toEqual({
			angaben: LEA,
			rufname: null
		});
		expect(await ladeProfil(holer(json(500, {})).holen)).toBeNull();
	});

	it('Rufname kommt mit den Angaben', async () => {
		const antwort = json(200, { angaben: LEA, rufname: 'Lea' });
		expect((await ladeProfil(holer(antwort).holen))?.rufname).toBe('Lea');
	});

	it('Rufname speichern: ok, Meldung des Servers bei Eingabefehler, sonst Störung', async () => {
		const { aufrufe, holen } = holer(json(200, { rufname: 'Hannes' }));
		expect(await speichereRufname('Hannes', holen)).toEqual({ art: 'ok', rufname: 'Hannes' });
		expect(aufrufe[0].pfad).toBe('/api/profil/rufname');
		expect(await speichereRufname('', holer(json(200, { rufname: null })).holen)).toEqual({
			art: 'ok',
			rufname: null
		});
		const zuLang = json(400, { fehler: 'eingabe', felder: { rufname: 'Höchstens 10 Zeichen.' } });
		expect(await speichereRufname('x', holer(zuLang).holen)).toEqual({
			art: 'eingabe',
			fehler: 'Höchstens 10 Zeichen.'
		});
		expect(await speichereRufname('x', holer(json(500, {})).holen)).toEqual({
			art: 'stoerung'
		});
	});
});

describe('A-KONTO-01: E-Mail-Wechsel', () => {
	it('202 → ok, schickt die neue Adresse', async () => {
		const { aufrufe, holen } = holer(json(202, {}));
		expect(await starteWechsel('lea.neu@example.org', holen)).toEqual({ art: 'ok' });
		expect(aufrufe[0].pfad).toBe('/api/profil/email');
		expect(JSON.parse(aufrufe[0].init.body as string)).toEqual({ email: 'lea.neu@example.org' });
	});

	it('400 gleich → gleich', async () => {
		const r = await starteWechsel(
			'Lea.Beispiel@EXAMPLE.org',
			holer(json(400, { fehler: 'gleich' })).holen
		);
		expect(r).toEqual({ art: 'gleich' });
	});

	it('400 eingabe → eingabe', async () => {
		expect(await starteWechsel('x', holer(json(400, { fehler: 'eingabe' })).holen)).toEqual({
			art: 'eingabe'
		});
	});

	it('429 → zu-viele', async () => {
		const r = await starteWechsel(
			'lea.neu@example.org',
			holer(json(429, { fehler: 'zu-viele' })).holen
		);
		expect(r).toEqual({ art: 'zu-viele' });
	});

	it('Netzfehler → stoerung', async () => {
		expect(
			await starteWechsel('lea.neu@example.org', holer(new TypeError('offline')).holen)
		).toEqual({
			art: 'stoerung'
		});
	});

	it('Bestätigen schickt beide Codes, 200 → ok', async () => {
		const { aufrufe, holen } = holer(json(200, {}));
		expect(await bestaetigeWechsel('111111', '222222', holen)).toEqual({ art: 'ok' });
		expect(aufrufe[0].pfad).toBe('/api/profil/email/bestaetigen');
		expect(JSON.parse(aufrufe[0].init.body as string)).toEqual({
			codeAlt: '111111',
			codeNeu: '222222'
		});
	});

	it('Bestätigen 400 falsch → falsch', async () => {
		const r = await bestaetigeWechsel('1', '2', holer(json(400, { fehler: 'falsch' })).holen);
		expect(r).toEqual({ art: 'falsch' });
	});

	it('unbekannte Antwort → stoerung', async () => {
		expect(await bestaetigeWechsel('1', '2', holer(json(500, {})).holen)).toEqual({
			art: 'stoerung'
		});
	});
});

describe('UI-06: Prüfung im Browser vor dem E-Mail-Wechsel', () => {
	it('leere Adresse → Meldung, sonst entscheidet der Server', () => {
		expect(emailEingabeFehler('  ')).toBe(MELDUNG_PROFIL.emailFehlt);
		expect(emailEingabeFehler('kein-at')).toBeNull();
	});

	it('fehlt einer der zwei Codes → Meldung', () => {
		expect(codeEingabeFehler('123456', '')).toBe(MELDUNG_PROFIL.codesFehlen);
		expect(codeEingabeFehler(' ', '123456')).toBe(MELDUNG_PROFIL.codesFehlen);
		expect(codeEingabeFehler('123456', '654321')).toBeNull();
	});
});

// Ränder, die der gemeinsame Abruf-Baustein genau so erhalten muss (Charakterisierung vor Schritt 13).
describe('Profil: Ränder der Deutung', () => {
	const wechsel = async (r: Response) => starteWechsel('neu@example.org', holer(r).holen);
	const rufname = async (r: Response) => speichereRufname('Lea', holer(r).holen);
	const STOERUNG = { art: 'stoerung' };

	it('401 und 404 sind Störung, beim Rufnamen und beim E-Mail-Wechsel', async () => {
		expect(await rufname(json(401, { fehler: 'abgemeldet' }))).toEqual(STOERUNG);
		expect(await rufname(json(404, { fehler: 'nicht-gefunden' }))).toEqual(STOERUNG);
		expect(await wechsel(json(401, { fehler: 'abgemeldet' }))).toEqual({ art: 'stoerung' });
		expect(await wechsel(json(404, { fehler: 'nicht-gefunden' }))).toEqual({ art: 'stoerung' });
	});

	it('429 ist zu-viele, auch ohne lesbaren Körper und mit JSON null', async () => {
		expect(await wechsel(unlesbar(429))).toEqual({ art: 'zu-viele' });
		expect(await wechsel(ungeprueft(429, null))).toEqual({ art: 'zu-viele' });
	});

	it('jedes 2xx ist ok, auch ohne lesbaren Körper und ohne Körper', async () => {
		expect(await bestaetigeWechsel('1', '2', holer(unlesbar(200)).holen)).toEqual({ art: 'ok' });
		expect(await rufname(unlesbar(200))).toEqual({ art: 'ok', rufname: null });
		expect(await rufname(new Response(null, { status: 204 }))).toEqual({
			art: 'ok',
			rufname: null
		});
	});

	it('eingabe ohne felder ist gültig, mit zwei Folgen', async () => {
		expect(await rufname(json(400, { fehler: 'eingabe' }))).toEqual({
			art: 'eingabe',
			fehler: 'Ungültig.'
		});
		expect(await wechsel(json(400, { fehler: 'eingabe' }))).toEqual({ art: 'eingabe' });
	});

	it('gleich, falsch, zu-viele und veraltet werden beim Rufnamen zu Störung', async () => {
		expect(await rufname(json(400, { fehler: 'gleich' }))).toEqual(STOERUNG);
		expect(await rufname(json(400, { fehler: 'falsch' }))).toEqual(STOERUNG);
		expect(await rufname(json(429, { fehler: 'zu-viele' }))).toEqual(STOERUNG);
		expect(await rufname(json(409, { fehler: 'veraltet' }))).toEqual(STOERUNG);
	});

	it('veraltet kennt das Profil nicht (keine Profil-Schnittstelle liefert es): Störung', async () => {
		expect(await wechsel(json(409, { fehler: 'veraltet' }))).toEqual({ art: 'stoerung' });
	});

	it('ein Wort gilt nur mit seinem Status; JSON null bei 400 ist Störung', async () => {
		expect(await wechsel(json(400, { fehler: 'zu-viele' }))).toEqual({ art: 'stoerung' });
		expect(await wechsel(json(409, { fehler: 'gleich' }))).toEqual({ art: 'stoerung' });
		expect(await wechsel(json(409, { fehler: 'eingabe' }))).toEqual({ art: 'stoerung' });
		expect(await wechsel(ungeprueft(400, null))).toEqual({ art: 'stoerung' });
	});

	it('Laden: unlesbarer Körper, falsche Form und Netzfehler geben null', async () => {
		expect(await ladeProfil(holer(unlesbar(200)).holen)).toBeNull();
		expect(await ladeProfil(holer(json(200, { angaben: 'Lea' })).holen)).toBeNull();
		expect(await ladeKontakt(holer(json(200, { kontakt: 5 })).holen)).toBeNull();
		expect(await ladeKontakt(holer(new Error('weg')).holen)).toBeNull();
	});
});
