import { describe, expect, it } from 'vitest';
import { ERFUNDENE_MITGLIEDER } from './erfundene-mitglieder.ts';
import { baueTestdatenMail, testdatenVerweigert } from './testdaten.ts';

describe('Sperre der Testdaten', () => {
	it('verweigert ohne MAIL_NUR_AN (Live)', () => {
		expect(testdatenVerweigert({}, 0)).toBe('MAIL_NUR_AN fehlt: testdaten laufen nur auf Test');
	});

	it.each(['', '  '])('verweigert mit leerem MAIL_NUR_AN %j', (wert) => {
		expect(testdatenVerweigert({ MAIL_NUR_AN: wert }, 0)).toBe(
			'MAIL_NUR_AN fehlt: testdaten laufen nur auf Test'
		);
	});

	it('verweigert, wenn schon Mitglieder da sind (zweiter Lauf)', () => {
		expect(testdatenVerweigert({ MAIL_NUR_AN: 'pl@example.org' }, 3)).toBe(
			'Mitglieder schon vorhanden: testdaten laufen nur auf einer leeren Datenbank'
		);
	});

	it('erlaubt auf Test mit leerer Datenbank', () => {
		expect(testdatenVerweigert({ MAIL_NUR_AN: 'pl@example.org' }, 0)).toBeNull();
	});
});

describe('Hinweis-Mail der Testdaten', () => {
	const mail = baueTestdatenMail('https://test.example.org');

	it('hat einen festen Betreff', () => {
		expect(mail.betreff).toBe('Test-Umgebung neu aufgesetzt');
	});

	it('nennt die Adresse und enthält keinen Code', () => {
		expect(mail.text).toContain('https://test.example.org');
		expect(mail.text).not.toMatch(/\d{6}/);
	});

	it('nennt die App beim Namen', () => {
		expect(mail.text).toContain('myBadibeach');
	});

	it('nennt jedes erfundene Konto mit seiner Rolle', () => {
		const [erste, ...weitere] = ERFUNDENE_MITGLIEDER;
		expect(mail.text).toContain(`${erste.email} (Administration)`);
		for (const m of weitere) expect(mail.text).toContain(`${m.email} (Mitglied)`);
	});
});

describe('Erfundene Mitglieder', () => {
	it('haben nur Adressen unter example.org (DS-08)', () => {
		expect(ERFUNDENE_MITGLIEDER.length).toBeGreaterThanOrEqual(2);
		for (const m of ERFUNDENE_MITGLIEDER) expect(m.email).toMatch(/^[a-z.]+@example\.org$/);
	});

	it('beginnen mit Erika Beispiel, der erste Admin der Test-Umgebung', () => {
		expect(ERFUNDENE_MITGLIEDER[0].email).toBe('erika.beispiel@example.org');
	});
});
