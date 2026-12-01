import { describe, expect, test } from 'vitest';
import { fuerStart } from './start.ts';

const m = (id: number, angeheftet = false) => ({ id, angeheftet });

describe('Mitteilungen auf der Startseite', () => {
	test('BB-FR-11: alle angehefteten und die drei neuesten anderen; mehr gibt es auf der Übersicht', () => {
		// Die Liste kommt sortiert vom Server: angeheftete zuerst, dann die neueste zuerst.
		const liste = [m(1, true), m(2, true), m(3), m(4), m(5), m(6), m(7)];
		expect(fuerStart(liste)).toEqual({
			zeigen: [m(1, true), m(2, true), m(3), m(4), m(5)],
			mehr: true
		});
	});

	test('BB-FR-11: bis drei andere ohne Link auf mehr; leer bleibt leer', () => {
		expect(fuerStart([m(1), m(2), m(3)])).toEqual({ zeigen: [m(1), m(2), m(3)], mehr: false });
		expect(fuerStart([])).toEqual({ zeigen: [], mehr: false });
	});
});
