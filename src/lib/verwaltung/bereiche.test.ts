import { describe, expect, test } from 'vitest';
import type { VerwaltungsRolle } from '../server/admin/rollen.ts';
import { BEREICHE, darf, type Bereich } from './bereiche.ts';

// Matrix aus docs/rollen-und-rechte.md («Wer darf was»): [lesen, schreiben] je Rolle und Bereich.
const MATRIX: Record<VerwaltungsRolle, Record<Bereich, [boolean, boolean]>> = {
	admin: { mitglieder: [true, true], mitteilungen: [false, false], rollen: [true, true] },
	vorstand: { mitglieder: [false, false], mitteilungen: [true, true], rollen: [false, false] }
};

describe('Bereiche der Verwaltung', () => {
	test('BB-RR-05: BEREICHE nennt genau die Rollen der Matrix', () => {
		expect(BEREICHE).toEqual({
			mitglieder: { lesen: ['admin'], schreiben: ['admin'] },
			mitteilungen: { lesen: ['vorstand'], schreiben: ['vorstand'] },
			rollen: { lesen: ['admin'], schreiben: ['admin'] }
		});
	});

	test('BB-RR-05: jede Rolle allein liest und schreibt nach der Matrix', () => {
		for (const [rolle, bereiche] of Object.entries(MATRIX)) {
			for (const [bereich, [lesen, schreiben]] of Object.entries(bereiche)) {
				const r = [rolle as VerwaltungsRolle];
				const b = bereich as Bereich;
				expect([rolle, bereich, darf(r, b, 'lesen'), darf(r, b, 'schreiben')]).toEqual([
					rolle,
					bereich,
					lesen,
					schreiben
				]);
			}
		}
	});

	test('BB-RR-01: Rechte addieren sich; ohne Rolle nichts', () => {
		for (const b of Object.keys(BEREICHE) as Bereich[]) {
			expect(darf(['admin', 'vorstand'], b, 'lesen')).toBe(true);
			expect(darf(['admin', 'vorstand'], b, 'schreiben')).toBe(true);
			expect(darf([], b, 'lesen')).toBe(false);
			expect(darf([], b, 'schreiben')).toBe(false);
		}
	});
});
