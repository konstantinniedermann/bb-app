// Nur lokal: legt einen Testbestand an (rund 200 erfundene Mitglieder, zwei Anlässe) und nennt
// die Personas: Erika (Administration und Vorstand), Kurt (Mitglied), Hanna Muster
// (Mitglied), Mona Vorlage (nur Vorstand) und Theo Platzhalter (nur Administration). Sie
// melden sich mit einem Code an, den Mailpit empfängt. Mehrfach ausführbar: Vorhandenes bleibt,
// Logins bleiben gültig.
// Aufruf über `make seed` (lädt .env). Bricht ab, wenn die Datenbank nicht lokal ist.
import { eq } from 'drizzle-orm';
import { machAdmin } from '../src/lib/server/admin/erster-admin.ts';
import { erstelleDb } from '../src/lib/server/db/index.ts';
import type { Rolle } from '../src/lib/server/admin/rollen.ts';
import { konto, kontoRolle } from '../src/lib/server/db/schema.ts';
import {
	legeBeispielAnlassAn,
	legeBeispielClubabendAn,
	meldeBeispielAntworten
} from './beispiel-anlass.ts';
import { legeBeispielMitgliederAn } from './beispiel-mitglieder.ts';
import { ERFUNDENE_MITGLIEDER, legeErfundeneMitgliederAn } from './erfundene-mitglieder.ts';

// Nur lokal, nicht auf Test (testdaten.ts legt nur ERFUNDENE_MITGLIEDER an).
const NUR_LOKAL = [
	{ vorname: 'Mona', nachname: 'Vorlage', email: 'mona.vorlage@example.org' },
	{ vorname: 'Theo', nachname: 'Platzhalter', email: 'theo.platzhalter@example.org' }
] as const;
const PERSONAS = [...ERFUNDENE_MITGLIEDER, ...NUR_LOKAL];

export function istLokaleDatenbank(url: string | undefined): boolean {
	if (!url) return false;
	try {
		return ['localhost', '127.0.0.1'].includes(new URL(url).hostname);
	} catch {
		return false;
	}
}

async function seed(): Promise<void> {
	const url = process.env.DATABASE_URL;
	if (!istLokaleDatenbank(url)) {
		console.error('Abbruch: DATABASE_URL zeigt nicht auf localhost oder 127.0.0.1.');
		process.exitCode = 1;
		return;
	}
	const db = erstelleDb(url as string);
	try {
		// Die Adressen gehen nur an Mailpit.
		const kontoIds = await legeErfundeneMitgliederAn(db, PERSONAS);
		await machAdmin(db, kontoIds[0], new Date());
		// Eine Beispiel-GV, damit Startseite und Verwaltung etwas zeigen (A-ANLASS-01).
		const [erika] = await db
			.select({ id: konto.mitgliedId })
			.from(konto)
			.where(eq(konto.id, kontoIds[0]));
		const jetzt = new Date();
		const gv = await legeBeispielAnlassAn(db, erika.id, jetzt);
		// Testbestand: rund 200 Mitglieder, ein zweiter Anlass, gemischte Antworten auf beide.
		const bestand = await legeBeispielMitgliederAn(db, jetzt);
		const clubabend = await legeBeispielClubabendAn(db, erika.id, jetzt);
		await meldeBeispielAntworten(db, gv, bestand, jetzt, 0);
		await meldeBeispielAntworten(db, clubabend, bestand, jetzt, 1);
		// Erika bekommt zur ersten Administration den Vorstand dazu (alle Bereiche); Mona und Theo je
		// eine Rolle, damit sich die Bereiche einzeln ausprobieren lassen.
		const einzelrollen: [number, Rolle][] = [
			[0, 'vorstand'],
			[3, 'vorstand'],
			[4, 'admin']
		];
		for (const [index, rolle] of einzelrollen) {
			await db.insert(kontoRolle).values({ kontoId: kontoIds[index], rolle }).onConflictDoNothing();
		}
		console.log(`Erfundene Mitglieder: ${PERSONAS.map((m) => m.email).join(', ')}`);
		console.log('Anmeldung mit Code per E-Mail (Mailpit empfängt ihn):');
		// Fünf Personas: Erika hat Administration und Vorstand, Kurt sieht nur, was jedes Mitglied
		// sieht, Hanna ebenso; Mona und Theo haben je eine Admin-Rolle.
		const personas = [
			'Administration und Vorstand',
			'Mitglied',
			'Mitglied',
			'Vorstand',
			'Administration'
		];
		for (const [index, rolle] of personas.entries()) {
			const { vorname, nachname, email } = PERSONAS[index];
			console.log(`  ${vorname} ${nachname} (${rolle}): ${email}`);
		}
	} finally {
		await db.$client.end();
	}
}

if (import.meta.main) await seed();
