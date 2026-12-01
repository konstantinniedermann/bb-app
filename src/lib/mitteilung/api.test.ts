import { describe, expect, test } from 'vitest';
import { holer, json } from '../../../tests/hilfen/abruf.ts';
import { holeMitteilung, holeMitteilungen } from './api.ts';

describe('Anfragen der Mitglieder zu Mitteilungen', () => {
	test('BB-FR-11: Übersicht und einzelne Mitteilung', async () => {
		const h = holer(json(200, { mitteilungen: [{ id: 1 }] }));
		expect(await holeMitteilungen(h.holen)).toEqual({ art: 'ok', daten: [{ id: 1 }] });
		expect(h.aufrufe[0]).toMatchObject({ pfad: '/api/mitteilungen', init: { method: 'GET' } });
		const e = holer(json(200, { mitteilung: { id: 7 } }));
		expect(await holeMitteilung(7, e.holen)).toEqual({ art: 'ok', daten: { id: 7 } });
		expect(e.aufrufe[0].pfad).toBe('/api/mitteilungen/7');
	});

	test('BB-FR-11: ohne Sitzung, unbekannt und andere Antworten', async () => {
		expect(await holeMitteilungen(holer(json(401, { fehler: 'abgemeldet' })).holen)).toEqual({
			art: 'abgemeldet'
		});
		expect(await holeMitteilung(3, holer(json(404, { fehler: 'nicht-gefunden' })).holen)).toEqual({
			art: 'nicht-gefunden'
		});
		expect(await holeMitteilungen(holer(json(403, { fehler: 'kein-recht' })).holen)).toEqual({
			art: 'stoerung'
		});
	});
});
