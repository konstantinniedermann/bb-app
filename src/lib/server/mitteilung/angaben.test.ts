import { describe, expect, test } from 'vitest';
import { WEGE_ANLASS, WEGE_VEREIN, pruefeInhalt, pruefeMitteilung } from './angaben.ts';

const AUSWAHLEN = ['alle', 'keine-antwort'] as const;
const GUT = { titel: 'Erinnerung', text: 'Bitte melde dich an.', auswahl: 'alle', weg: 'push' };

describe('Mitteilung prüfen', () => {
	test('FR-42: gültige Angaben kommen getrimmt zurück', () => {
		expect(
			pruefeMitteilung(
				{ ...GUT, titel: '  Erinnerung ', text: ' Bitte melde dich an.\n', weg: 'push-und-mail' },
				AUSWAHLEN,
				WEGE_VEREIN
			)
		).toEqual({
			ok: true,
			werte: {
				titel: 'Erinnerung',
				text: 'Bitte melde dich an.',
				auswahl: 'alle',
				weg: 'push-und-mail'
			}
		});
	});

	test('BB-FR-10: Titel 80 Zeichen ok, 81 abgewiesen', () => {
		expect(pruefeMitteilung({ ...GUT, titel: 'a'.repeat(80) }, AUSWAHLEN, WEGE_VEREIN).ok).toBe(
			true
		);
		expect(pruefeMitteilung({ ...GUT, titel: 'a'.repeat(81) }, AUSWAHLEN, WEGE_VEREIN)).toEqual({
			ok: false,
			felder: ['titel']
		});
	});

	test('BB-FR-10: Text 2000 Zeichen ok, 2001 abgewiesen', () => {
		expect(pruefeMitteilung({ ...GUT, text: 'a'.repeat(2000) }, AUSWAHLEN, WEGE_VEREIN).ok).toBe(
			true
		);
		expect(pruefeMitteilung({ ...GUT, text: 'a'.repeat(2001) }, AUSWAHLEN, WEGE_VEREIN)).toEqual({
			ok: false,
			felder: ['text']
		});
	});

	test('FR-42: Text leer nach trim abgewiesen', () => {
		expect(pruefeMitteilung({ ...GUT, text: ' \n\t ' }, AUSWAHLEN, WEGE_VEREIN)).toEqual({
			ok: false,
			felder: ['text']
		});
		expect(pruefeMitteilung({ ...GUT, titel: '   ' }, AUSWAHLEN, WEGE_VEREIN)).toEqual({
			ok: false,
			felder: ['titel']
		});
	});

	test('FR-43: Auswahl nur aus der übergebenen Liste', () => {
		for (const auswahl of ['kommt', '', 1, null, undefined])
			expect(
				pruefeMitteilung({ ...GUT, auswahl }, AUSWAHLEN, WEGE_VEREIN),
				String(auswahl)
			).toEqual({
				ok: false,
				felder: ['auswahl']
			});
		expect(pruefeMitteilung({ ...GUT, auswahl: 'keine-antwort' }, AUSWAHLEN, WEGE_VEREIN).ok).toBe(
			true
		);
	});

	test('FR-44: unbekannter Weg abgewiesen', () => {
		for (const weg of ['mail', 'PUSH', '', null, 3])
			expect(pruefeMitteilung({ ...GUT, weg }, AUSWAHLEN, WEGE_VEREIN), String(weg)).toEqual({
				ok: false,
				felder: ['weg']
			});
		for (const weg of ['push', 'push-sonst-mail', 'push-und-mail'])
			expect(pruefeMitteilung({ ...GUT, weg }, AUSWAHLEN, WEGE_VEREIN).ok, weg).toBe(true);
	});

	test('BB-FR-12: kein Versand nur beim Verein', () => {
		expect(pruefeMitteilung({ ...GUT, weg: 'kein-versand' }, AUSWAHLEN, WEGE_VEREIN).ok).toBe(true);
		expect(pruefeMitteilung({ ...GUT, weg: 'kein-versand' }, AUSWAHLEN, WEGE_ANLASS)).toEqual({
			ok: false,
			felder: ['weg']
		});
	});

	test('FR-42: falsche Form meldet alle Felder', () => {
		for (const roh of [null, 'x', 42, []])
			expect(pruefeMitteilung(roh, AUSWAHLEN, WEGE_VEREIN)).toEqual({
				ok: false,
				felder: ['titel', 'text', 'auswahl', 'weg']
			});
		expect(
			pruefeMitteilung({ titel: 5, text: {}, auswahl: 'alle', weg: 'push' }, AUSWAHLEN, WEGE_VEREIN)
		).toEqual({ ok: false, felder: ['titel', 'text'] });
	});

	describe('nur Titel und Text (Ändern)', () => {
		test('BB-FR-10: gültig kommt getrimmt zurück, Weg und Auswahl braucht es nicht', () => {
			expect(pruefeInhalt({ titel: ' Neu ', text: 'Text\n' })).toEqual({
				ok: true,
				werte: { titel: 'Neu', text: 'Text' }
			});
		});

		test('BB-FR-10: leerer Titel und zu langer Text abgewiesen', () => {
			expect(pruefeInhalt({ titel: ' ', text: 'a'.repeat(2001) })).toEqual({
				ok: false,
				felder: ['titel', 'text']
			});
			expect(pruefeInhalt(null)).toEqual({ ok: false, felder: ['titel', 'text'] });
		});
	});
});
