import { describe, expect, it } from 'vitest';
import { KLASSIERUNGEN, istKlassierung, klassierungName } from './klassierung.ts';

describe('Klassierung', () => {
	it('FR-34: die Skala hat die 13 Stufen N1 bis R9 und «keine»', () => {
		expect(KLASSIERUNGEN).toHaveLength(14);
		expect(KLASSIERUNGEN[0]).toBe('N1');
		expect(KLASSIERUNGEN[12]).toBe('R9');
		expect(KLASSIERUNGEN[13]).toBe('keine');
	});

	it('FR-37: keine Lizenz ist eine Klassierung, R10 nicht', () => {
		expect(istKlassierung('keine')).toBe(true);
		expect(istKlassierung('R9')).toBe(true);
		expect(istKlassierung('R10')).toBe(false);
		expect(klassierungName('keine')).toBe('keine Lizenz');
		expect(klassierungName('R4')).toBe('R4');
	});
});
