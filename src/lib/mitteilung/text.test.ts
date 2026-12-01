import { describe, expect, test } from 'vitest';
import { absaetze, anfang, datumText } from './text.ts';

describe('Text einer Mitteilung', () => {
	test('BB-FR-10: Leerzeilen trennen Absätze, einfache Umbrüche bleiben im Absatz', () => {
		expect(absaetze('Erster\nnoch erster\n\n\nZweiter')).toEqual([
			[{ art: 'text', text: 'Erster\nnoch erster' }],
			[{ art: 'text', text: 'Zweiter' }]
		]);
	});

	test('BB-FR-10: Links werden erkannt, ein Satzzeichen danach gehört nicht dazu', () => {
		expect(absaetze('Infos auf https://badibeach.example.org/gv. Danke!')).toEqual([
			[
				{ art: 'text', text: 'Infos auf ' },
				{
					art: 'link',
					href: 'https://badibeach.example.org/gv',
					text: 'https://badibeach.example.org/gv'
				},
				{ art: 'text', text: '. Danke!' }
			]
		]);
		expect(absaetze('(siehe http://example.org/a)')).toEqual([
			[
				{ art: 'text', text: '(siehe ' },
				{ art: 'link', href: 'http://example.org/a', text: 'http://example.org/a' },
				{ art: 'text', text: ')' }
			]
		]);
	});

	test('BB-FR-10: eine Klammer, die zur Adresse gehört, bleibt im Link', () => {
		const link = 'https://de.wikipedia.org/wiki/Badi_(Olten)';
		expect(absaetze(`Siehe ${link}.`)).toEqual([
			[
				{ art: 'text', text: 'Siehe ' },
				{ art: 'link', href: link, text: link },
				{ art: 'text', text: '.' }
			]
		]);
	});

	test('BB-FR-10: andere Schemata und HTML bleiben Text', () => {
		const roh = 'javascript:alert(1) <b>fett</b> <a href="https://x.example">x</a>';
		const teile = absaetze(roh).flat();
		expect(teile.filter((t) => t.art === 'link').map((t) => t.text)).toEqual(['https://x.example']);
		expect(teile.filter((t) => t.art === 'link').every((t) => t.href.startsWith('https://'))).toBe(
			true
		);
		expect(teile.map((t) => t.text).join('')).toBe(roh);
	});

	test('BB-FR-11: der Anfang für die Übersicht ist einzeilig und gekürzt', () => {
		expect(anfang('Kurz\n\nZweiter Absatz')).toBe('Kurz Zweiter Absatz');
		const lang = anfang('Wort '.repeat(100));
		expect(lang.length).toBeLessThanOrEqual(120);
		expect(lang.endsWith('…')).toBe(true);
	});

	test('BB-FR-11: Datum mit Jahr in Schweizer Zeit', () => {
		expect(datumText('2026-11-02T12:00:00Z')).toBe('2. November 2026');
		// Kurz vor Mitternacht UTC ist in Zürich schon der nächste Tag.
		expect(datumText('2026-12-31T23:30:00Z')).toBe('1. Januar 2027');
	});
});
