import { describe, expect, test } from 'vitest';
import { profilMeldung, rolleMeldung, zugangMeldung } from './meldung.ts';

describe('Meldungen der Verwaltung (FR-56)', () => {
	test('Profil: Feldnamen wie im Formular, in der Reihenfolge der Felder', () => {
		expect(profilMeldung(['telefon', 'strasse'])).toEqual({
			titel: 'Dein Profil',
			text: 'Die Verwaltung hat dein Profil geändert: Strasse, Telefon.',
			pfad: '/profil'
		});
		expect(profilMeldung(['email']).text).toBe('Die Verwaltung hat dein Profil geändert: E-Mail.');
	});

	test('Rolle vergeben und entzogen', () => {
		expect(rolleMeldung('admin', 'vergeben')).toEqual({
			titel: 'myBadibeach',
			text: 'Du hast neu die Rolle «Administration».',
			pfad: '/'
		});
		expect(rolleMeldung('vorstand', 'entzogen')).toEqual({
			titel: 'myBadibeach',
			text: 'Deine Rolle «Vorstand» wurde entfernt.',
			pfad: '/'
		});
	});

	test('Zugang wieder offen', () => {
		expect(zugangMeldung()).toEqual({
			titel: 'myBadibeach',
			text: 'Dein Zugang zu myBadibeach ist wieder offen.',
			pfad: '/'
		});
	});
});
