import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import {
	legeEigeneDatenbankAn,
	type EigeneDatenbank
} from '../../../../tests/hilfen/eigene-datenbank.ts';

// Migration 0002: Die Rollen der tco-app (`mytco`, `mitglieder`) werden zu denen von Badibeach
// (`admin`, `vorstand`), auch in Verlauf, Mitteilungen und Ansichten lokaler Datenbanken.
let eigene: EigeneDatenbank | undefined;
const sql = (text: string, werte: unknown[] = []) => eigene!.db.$client.query(text, werte);

beforeAll(async () => {
	eigene = await legeEigeneDatenbankAn('migration_rollen', { bis: '0001_einladung' });
	const { rows } = await sql(
		`insert into mitglied (vorname, nachname, email, strasse, plz, ort)
		 values ('Erika', 'Erfunden', 'erika@example.org', 'Erfundenweg 1', '4600', 'Olten')
		 returning id`
	);
	const mitgliedId = rows[0].id as number;
	const k = await sql(`insert into konto (mitglied_id) values ($1) returning id`, [mitgliedId]);
	const kontoId = k.rows[0].id as number;
	await sql(`insert into konto_rolle (konto_id, rolle) values ($1, 'mytco'), ($1, 'mitglieder')`, [
		kontoId
	]);
	await sql(
		`insert into aenderung (mitglied_id, urheber_art, aktion, detail) values
		 ($1, 'automatisch', 'rolle-vergeben', 'mytco'),
		 ($1, 'automatisch', 'rolle-entzogen', 'mitglieder'),
		 ($1, 'admin', 'feld-geaendert', 'mitglieder')`,
		[mitgliedId]
	);
	await sql(
		`insert into mitteilung (bezug, gesendet_am, titel, text, auswahl, weg) values
		 ('verein', now(), 'A', 'a', 'rolle-mytco', 'push'),
		 ('verein', now(), 'B', 'b', 'rolle-mitglieder', 'push'),
		 ('verein', now(), 'C', 'c', 'alle', 'push')`
	);
	await sql(
		`insert into sitzung (kennung_hash, konto_id, sitzungsversion, erstellt_am, zuletzt_genutzt, ansicht_rolle)
		 values ('h1', $1, 1, now(), now(), 'mitglieder'), ('h2', $1, 1, now(), now(), 'mitglied')`,
		[kontoId]
	);
	await migrate(drizzle(eigene.db.$client), { migrationsFolder: 'drizzle' });
}, 30_000);

afterAll(async () => {
	await eigene?.abbauen();
});

describe('Migration 0002: Rollen von Badibeach', () => {
	test('BB-RR-01: mytco wird admin, mitglieder wird vorstand', async () => {
		const { rows } = await sql(`select rolle from konto_rolle order by rolle`);
		expect(rows.map((r) => r.rolle)).toEqual(['admin', 'vorstand']);
	});

	test('Verlauf: nur Rollen-Einträge werden umgeschrieben', async () => {
		const { rows } = await sql(`select aktion, detail from aenderung order by id`);
		expect(rows).toEqual([
			{ aktion: 'rolle-vergeben', detail: 'admin' },
			{ aktion: 'rolle-entzogen', detail: 'vorstand' },
			{ aktion: 'feld-geaendert', detail: 'mitglieder' }
		]);
	});

	test('Mitteilungen: Auswahl nach Rolle bekommt die neuen Namen', async () => {
		const { rows } = await sql(`select auswahl from mitteilung order by id`);
		expect(rows.map((r) => r.auswahl)).toEqual(['rolle-admin', 'rolle-vorstand', 'alle']);
	});

	test('Ansicht als Mitglieder-Admin der tco-app wird Ansicht als Vorstand', async () => {
		const { rows } = await sql(`select ansicht_rolle from sitzung order by kennung_hash`);
		expect(rows.map((r) => r.ansicht_rolle)).toEqual(['vorstand', 'mitglied']);
	});

	test('Die alten Rollen lassen sich nicht mehr speichern', async () => {
		const { rows } = await sql(`select id from konto limit 1`);
		await expect(
			sql(`insert into konto_rolle (konto_id, rolle) values ($1, 'mytco')`, [rows[0].id])
		).rejects.toThrow(/konto_rolle_rolle_check/);
		await expect(sql(`update sitzung set ansicht_rolle = 'mitglieder'`)).rejects.toThrow(
			/sitzung_ansicht_rolle_check/
		);
	});
});
