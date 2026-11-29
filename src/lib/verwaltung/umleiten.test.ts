import { describe, expect, test } from 'vitest';
import { bereichVon, nurAnsehen, rechte, startziel, umleitung } from './umleiten.ts';

describe('RR-07: Bereiche der Verwaltung je Rolle', () => {
	test('BB-RR-05: startziel: die Administration beginnt bei den Mitgliedern, der Vorstand bei den Mitteilungen', () => {
		expect(startziel(['admin'])).toBe('/verwaltung/mitglieder');
		expect(startziel(['vorstand'])).toBe('/verwaltung/mitteilungen');
		expect(startziel(['admin', 'vorstand'])).toBe('/verwaltung/mitglieder');
		expect(startziel([])).toBe('/');
	});

	test('bereichVon ordnet jede Seite ihrem Bereich zu', () => {
		expect(bereichVon('/verwaltung/mitglieder')).toBe('mitglieder');
		expect(bereichVon('/verwaltung/mitglieder/12')).toBe('mitglieder');
		expect(bereichVon('/verwaltung/anlaesse/neu')).toBe('mitglieder');
		expect(bereichVon('/verwaltung/fairgate')).toBe('mitglieder');
		expect(bereichVon('/verwaltung/einladungen')).toBe('mitglieder');
		expect(bereichVon('/verwaltung/verlauf')).toBe('mitglieder');
		expect(bereichVon('/verwaltung/mitteilungen')).toBe('mitteilungen');
		expect(bereichVon('/verwaltung/rollen')).toBe('rollen');
		expect(bereichVon('/verwaltung/bestaetigen')).toBeNull();
		expect(bereichVon('/verwaltung')).toBeNull();
		// Kein Präfix-Treffer über die Grenze eines Pfadteils hinaus.
		expect(bereichVon('/verwaltung/rollenspiel')).toBeNull();
	});

	test('eine Seite ausserhalb der lesbaren Bereiche leitet zum startziel um', () => {
		expect(umleitung('/verwaltung/rollen', ['vorstand'], false)).toBe('/verwaltung/mitteilungen');
		expect(umleitung('/verwaltung/mitglieder', ['vorstand'], false)).toBe(
			'/verwaltung/mitteilungen'
		);
		expect(umleitung('/verwaltung/einlesen', ['vorstand'], false)).toBe('/verwaltung/mitteilungen');
		expect(umleitung('/verwaltung/mitteilungen', ['admin'], false)).toBe('/verwaltung/mitglieder');
		expect(umleitung('/verwaltung/rollen', [], false)).toBe('/');
		expect(umleitung('/verwaltung/mitglieder', [], false)).toBe('/');
		expect(umleitung('/verwaltung/anlaesse', [], false)).toBe('/');
		expect(umleitung('/verwaltung/mitteilungen', [], false)).toBe('/');
	});

	test('das startziel führt nie im Kreis: es bleibt, oder es liegt ausserhalb der Verwaltung', () => {
		for (const r of [['admin'], ['vorstand'], ['admin', 'vorstand'], []] as const) {
			const ziel = startziel(r);
			if (ziel.startsWith('/verwaltung')) expect(umleitung(ziel, r, false)).toBeNull();
		}
	});

	test('lesbare Seiten und die Bestätigung bleiben', () => {
		expect(umleitung('/verwaltung/rollen', ['admin'], false)).toBeNull();
		expect(umleitung('/verwaltung/mitglieder/12', ['admin'], false)).toBeNull();
		expect(umleitung('/verwaltung/mitteilungen', ['vorstand'], false)).toBeNull();
		expect(umleitung('/verwaltung/bestaetigen', [], false)).toBeNull();
	});

	test('Seiten zum Anlegen: mit Schreibrecht bleiben, in der Ansicht zur Liste ihres Bereichs', () => {
		expect(umleitung('/verwaltung/mitglieder/neu', ['admin'], false)).toBeNull();
		expect(umleitung('/verwaltung/anlaesse/neu', ['admin'], false)).toBeNull();
		// In der Ansicht schreibt keine Rolle, auch nicht die gewählte.
		expect(umleitung('/verwaltung/anlaesse/neu', ['admin'], true)).toBe('/verwaltung/anlaesse');
	});

	test('BB-RR-05: rechte je Rolle; in der Ansicht schreibt niemand', () => {
		expect(rechte(['admin'], false)).toEqual({
			darfLesen: { mitglieder: true, mitteilungen: false, rollen: true },
			darfSchreiben: { mitglieder: true, mitteilungen: false, rollen: true }
		});
		expect(rechte(['vorstand'], false)).toEqual({
			darfLesen: { mitglieder: false, mitteilungen: true, rollen: false },
			darfSchreiben: { mitglieder: false, mitteilungen: true, rollen: false }
		});
		expect(rechte(['vorstand'], true)).toEqual({
			darfLesen: { mitglieder: false, mitteilungen: true, rollen: false },
			darfSchreiben: { mitglieder: false, mitteilungen: false, rollen: false }
		});
	});

	test('nurAnsehen: Hinweis auf Seiten, die die Rolle nur lesen darf, nicht im Verlauf und nicht in der Ansicht', () => {
		// Jede Rolle von Badibeach schreibt, was sie liest: ohne Ansicht kein Hinweis.
		for (const r of [['admin'], ['vorstand'], ['admin', 'vorstand']] as const) {
			for (const pfad of [
				'/verwaltung/mitglieder/12',
				'/verwaltung/mitteilungen',
				'/verwaltung/rollen'
			]) {
				expect(nurAnsehen(pfad, r, false)).toBeNull();
			}
		}
		expect(nurAnsehen('/verwaltung/verlauf', ['admin'], false)).toBeNull();
		expect(nurAnsehen('/verwaltung/rollen', ['admin'], false)).toBeNull();
		expect(nurAnsehen('/verwaltung/mitglieder', ['vorstand'], false)).toBeNull();
		expect(nurAnsehen('/verwaltung/mitglieder', ['admin'], true)).toBeNull();
		expect(nurAnsehen('/verwaltung/bestaetigen', ['admin'], false)).toBeNull();
	});
});
