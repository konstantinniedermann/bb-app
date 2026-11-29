// Hilfen der Login-Tests im Testprozess: Konten und Mitglieder anlegen und Sitzungen ausstellen
// über dieselbe Fachlogik wie der Server (gleiche Datenbank). Diese Hilfen schicken nie eine Mail
// und zählen nicht gegen die Grenzen pro IP (Code-Anfragen und Versuche, 10 pro Stunde für den
// ganzen Lauf). Anlass und Mailpit stehen in den Dateien daneben.
import { createHash, randomUUID } from 'node:crypto';
import type { Page } from '@playwright/test';
import { eq } from 'drizzle-orm';
import { setzeRollen, type Rolle } from '../../../src/lib/server/admin/rollen.ts';
import { schreibeVerlauf } from '../../../src/lib/server/admin/verlauf.ts';
import { konto, mitglied, pushAbo, sitzung } from '../../../src/lib/server/db/schema.ts';
import {
	SITZUNG_COOKIE,
	SITZUNG_GUELTIG_MS,
	erstelleSitzung
} from '../../../src/lib/server/login/sitzung.ts';
import { legeMitgliedAn } from '../../hilfen/mitglieder.ts';
import { hole, schliesseVerbindung } from './verbindung.ts';

/** Erfundenes Mitglied mit Konto; die Adresse ist pro Aufruf eindeutig. */
export async function legeKontoAn(vorname: string, nachname?: string) {
	return legeMitgliedAn(hole().db, { vorname, nachname });
}

/** Erfundenes Mitglied mit Konto und beiden Rollen, Administration und Vorstand (alle Bereiche). */
export async function legeAdminAn(vorname: string) {
	return legeRollenkontoAn(vorname, ['admin', 'vorstand']);
}

/** Erfundenes Mitglied mit Konto und genau diesen Rollen (Code-Bestätigung fehlt noch). */
export async function legeRollenkontoAn(vorname: string, rollen: Rolle[], nachname?: string) {
	const konto = await legeKontoAn(vorname, nachname);
	await setzeRollen(hole().db, { art: 'automatisch' }, konto.kontoId, rollen, [], new Date());
	return konto;
}

/**
 * Meldet den Browser an, als hätte das Konto sich mit einem Code per E-Mail eingeloggt (Sitzung mit
 * Passkey-Hinweis, wie der Login sie anlegt), ohne Mail und ohne die Grenzen pro IP zu zählen. Den
 * Weg über die Login-Seite prüfen `login.test.ts` und `passkey.test.ts`.
 */
export async function meldeMitSitzungAn(page: Page, kontoId: number): Promise<void> {
	const kennung = await erstelleSitzung(hole().db, kontoId, new Date(), undefined, {
		passkeyHinweis: true
	});
	await page.context().addCookies([
		{
			name: SITZUNG_COOKIE,
			value: kennung,
			domain: 'localhost',
			path: '/',
			httpOnly: true,
			sameSite: 'Lax',
			expires: Math.floor((Date.now() + SITZUNG_GUELTIG_MS) / 1000)
		}
	]);
}

/** Eine Sitzung, die seit zwei Tagen nicht genutzt wurde: der Server verlängert ihr Cookie. */
export async function legeAlteSitzungAn(kontoId: number): Promise<string> {
	return erstelleSitzung(hole().db, kontoId, new Date(Date.now() - 2 * 24 * 60 * 60 * 1000));
}

/** Setzt den Rufnamen eines erfundenen Mitglieds (nur das Mitglied selbst tut das im Profil). */
export async function setzeRufname(mitgliedId: number, rufname: string | null): Promise<void> {
	await hole().db.update(mitglied).set({ rufname }).where(eq(mitglied.id, mitgliedId));
}

/** Setzt die Telefonnummer eines erfundenen Mitglieds (FR-19: Doppelpartner sehen sie). */
export async function setzeTelefon(mitgliedId: number, telefon: string): Promise<void> {
	await hole().db.update(mitglied).set({ telefon }).where(eq(mitglied.id, mitgliedId));
}

/**
 * Wie die frühere Selbständerung der Adresse im Profil (tco-app, Annahme K-19.2): Adresse,
 * Markierung «für Fairgate offen» und Verlauf. Seit #11 ändert das Mitglied die Adresse nicht mehr
 * selbst; die Liste «Für Fairgate» ruht bis #12.
 */
export async function aendertAdresseSelbst(
	mitgliedId: number,
	adresse: { strasse: string; plz: string; ort: string }
): Promise<void> {
	const jetzt = new Date();
	await hole().db.transaction(async (tx) => {
		await tx
			.update(mitglied)
			.set({ ...adresse, fairgateOffenSeit: jetzt })
			.where(eq(mitglied.id, mitgliedId));
		await schreibeVerlauf(
			tx,
			mitgliedId,
			{ art: 'mitglied', mitgliedId },
			(['strasse', 'plz', 'ort'] as const).map((detail) => ({
				aktion: 'feld-geaendert' as const,
				detail
			})),
			jetzt
		);
	});
}

export async function setzeJahrgang(mitgliedId: number, jahrgang: number | null): Promise<void> {
	await hole().db.update(mitglied).set({ jahrgang }).where(eq(mitglied.id, mitgliedId));
}

/**
 * Das erfundene Mitglied ist ausgetreten, ohne die Folgen eines Austritts (seine Anmeldungen
 * bleiben stehen), wie nach dem Anmeldeschluss.
 */
export async function setzeAusgetreten(mitgliedId: number): Promise<void> {
	await hole()
		.db.update(mitglied)
		.set({ status: 'ausgetreten', austrittAm: new Date() })
		.where(eq(mitglied.id, mitgliedId));
}

/**
 * Erfundenes Mitglied, ausgetreten oder zum Löschen vorgemerkt, mit gespeicherten Rollen.
 * `davor`: der Zustand vor dem Vormerken (nur bei `vorgemerkt`).
 */
export async function legeEhemaligesAn(
	vorname: string,
	nachname: string,
	status: 'ausgetreten' | 'vorgemerkt',
	rollen: Rolle[],
	davor: 'aktiv' | 'ausgetreten' = 'aktiv'
) {
	const m = await legeMitgliedAn(hole().db, { vorname, nachname, status, rollen });
	if (status === 'vorgemerkt' && davor === 'ausgetreten') {
		await hole()
			.db.update(mitglied)
			.set({ statusVorher: 'ausgetreten', austrittAm: new Date() })
			.where(eq(mitglied.id, m.mitgliedId));
	}
	return m;
}

export async function beendeAlleSitzungen(kontoId: number): Promise<void> {
	await hole().dienst.beendeAlleSitzungen(kontoId);
}

/**
 * Bestätigt die Verwaltung für alle Sitzungen des Kontos direkt in der Datenbank, wie es der
 * Mail-Code auf «Verwaltung öffnen» täte; ohne Mail (Budget je Adresse, Mailpit).
 */
export async function bestaetigeVerwaltungDirekt(kontoId: number): Promise<void> {
	await hole()
		.db.update(sitzung)
		.set({ adminBestaetigtAm: new Date() })
		.where(eq(sitzung.kontoId, kontoId));
}

/** Ein angemeldetes Gerät des Mitglieds, wahlweise mit erfundenem Push-Abo; ohne Browser. */
export async function legeGeraetAn(kontoId: number, push: boolean): Promise<void> {
	const kennung = await erstelleSitzung(hole().db, kontoId, new Date());
	if (!push) return;
	await hole()
		.db.insert(pushAbo)
		.values({
			endpunkt: `https://push.example.org/${randomUUID()}`,
			sitzungHash: createHash('sha256').update(kennung).digest('hex'),
			kontoId,
			p256dh: 'erfunden',
			auth: 'erfunden',
			eingerichtetAm: new Date()
		});
}

/** Schaltet ein Thema der Mitteilungen ab, wie es das Mitglied im Profil täte. */
export async function schalteThemaVereinAb(kontoId: number): Promise<void> {
	await hole().db.update(konto).set({ themaVerein: false }).where(eq(konto.id, kontoId));
}

export async function schliesseLoginHilfen(): Promise<void> {
	await schliesseVerbindung();
}
