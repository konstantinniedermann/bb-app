import { describe, expect, test } from 'vitest';
import { ERLAUBT_IN_ANSICHT, riegel } from './admin/ansicht.ts';
import { effektiveRollen } from './admin/rollen.ts';

describe('Ansicht als …: Riegel für speichernde Anfragen', () => {
	test('in der Ansicht scheitert jede speichernde Anfrage, auch Eigenes', async () => {
		const r = riegel('POST', '/api/profil/rufname', 'vorstand');
		expect(r).not.toBeNull();
		expect([r!.status, await r!.json()]).toEqual([403, { fehler: 'nur-ansehen' }]);
		expect(r!.headers.get('cache-control')).toBe('no-store');
		const d = riegel('DELETE', '/api/passkey', 'mitglied');
		expect([d?.status, await d?.json()]).toEqual([403, { fehler: 'nur-ansehen' }]);
		expect(riegel('PUT', '/api/admin/mitglieder/1', 'vorstand')?.status).toBe(403);
		expect(riegel('POST', '/api/admin/ansicht', 'mitglied')?.status).toBe(403);
	});

	test('A-ROLLE-09: in der Ansicht als … ist Anmelden und Rufname gesperrt', () => {
		for (const pfad of ['/api/anlaesse/1/anmeldung', '/api/profil/rufname']) {
			expect(riegel('POST', pfad, 'mitglied')?.status).toBe(403);
		}
		expect(riegel('GET', '/api/anlaesse/1', 'mitglied')).toBeNull();
	});

	test('Beenden, Logout und die Bestätigung per Mail-Code bleiben offen', () => {
		expect(riegel('POST', '/api/logout', 'vorstand')).toBeNull();
		for (const pfad of ERLAUBT_IN_ANSICHT) expect(riegel('POST', pfad, 'mitglied')).toBeNull();
	});

	test('die Ausnahmen gelten nur für den genauen Pfad, nicht mit Schrägstrich am Ende', () => {
		expect(riegel('POST', '/api/logout/', 'vorstand')?.status).toBe(403);
		expect(riegel('POST', '/api/admin/ansicht/beenden/', 'vorstand')?.status).toBe(403);
	});

	test('Lesen bleibt offen, ohne Ansicht greift der Riegel nicht', () => {
		expect(riegel('GET', '/api/admin/mitglieder', 'vorstand')).toBeNull();
		expect(riegel('HEAD', '/api/sitzung', 'vorstand')).toBeNull();
		expect(riegel('POST', '/api/profil/rufname', null)).toBeNull();
		expect(riegel('POST', '/verwaltung', 'vorstand')).toBeNull();
	});

	test('effektiveRollen: ohne Ansicht die echten, Mitglied ohne Verwaltung', () => {
		expect(effektiveRollen(['admin', 'vorstand'], null)).toEqual(['admin', 'vorstand']);
		expect(effektiveRollen(['admin'], 'mitglied')).toEqual([]);
		expect(effektiveRollen(['admin'], 'vorstand')).toEqual(['vorstand']);
		expect(effektiveRollen(['admin', 'vorstand'], 'vorstand')).toEqual(['vorstand']);
	});
});
