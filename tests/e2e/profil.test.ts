import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import { legeKontoAn, schliesseLoginHilfen, meldeMitSitzungAn } from './hilfen/login.ts';
import { holeMailCode } from './hilfen/mail.ts';
import { startetVomSymbol } from './hilfen/geraet.ts';
import { klappeAuf, pruefeBildschirm, sammleKonsolenfehler } from './hilfen/seite.ts';

// Eigene Angaben im Profil (A-KONTO-01: Rufname und E-Mail) am Handy. Alle Browser kommen von
// 127.0.0.1 an denselben Server; die Grenze von 10 Code-Anfragen pro IP und Stunde gilt für den
// ganzen Lauf (Login-Tests, E-Mail-Wechsel). Jeder Test braucht darum nur die nötigen Anfragen.

test.afterAll(async () => {
	await schliesseLoginHilfen();
});

test.beforeEach(async ({ page }, info) => {
	test.skip(info.project.name === 'desktop', 'nur Handy'); // skip: Das Profil ist fürs Handy gebaut; am Computer prüft verwaltung.test.ts die Liste Für Fairgate
	// Das Mitglied nutzt Badibeach vom Symbol aus; im Handy-Browser käme die Einstiegsseite (A-HILFE-02).
	await startetVomSymbol(page);
});

async function meldeAn(page: Page, vorname: string) {
	const konto = await legeKontoAn(vorname);
	await meldeMitSitzungAn(page, konto.kontoId);
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1, name: `Hoi ${vorname}` })).toBeVisible();
	return konto;
}

async function oeffneProfil(page: Page) {
	await page
		.getByRole('navigation', { name: 'Hauptnavigation' })
		.getByRole('link', { name: 'Profil' })
		.click();
	await expect(page).toHaveURL(/\/profil$/);
	await klappeAuf(page, 'Meine Angaben');
	await expect(page.getByText('zugleich dein Login')).toBeVisible();
	await expect(page.getByText('Name und Mitgliedernummer pflegt der Verein.')).toBeVisible();
}

/** Die Kachel einer Angabe im Aufklappbereich «Meine Angaben» (Text und «Ändern»). */
const kachel = (page: Page, titel: string) =>
	page.locator('.kachel').filter({ has: page.getByText(titel, { exact: true }) });

test('BB-A-PROFIL-01, BB-A-PROFIL-02: das Profil zeigt nur, was Badibeach führt', async ({
	page
}, info) => {
	const fehler = sammleKonsolenfehler(page);
	await meldeAn(page, 'Ronja');
	await oeffneProfil(page);
	await expect(kachel(page, 'E-Mail')).toBeVisible();
	await expect(kachel(page, 'Rufname')).toContainText('nicht angegeben');
	for (const weg of ['Telefon', 'Adresse', 'Lizenznummer', 'Klassierung']) {
		await expect(page.getByText(weg, { exact: true })).toHaveCount(0);
	}
	await expect(page.getByText(/Jahrgang/)).toHaveCount(0);
	await expect(page.locator('p').filter({ hasText: /^Ronja/ })).toBeVisible();
	await pruefeBildschirm(page, info, 'profil-angaben');
	expect(fehler).toEqual([]);
});

test('SI-09, A-KONTO-01: Mitglied wechselt die E-Mail mit zwei Codes', async ({ page }, info) => {
	const fehler = sammleKonsolenfehler(page);
	const konto = await meldeAn(page, 'Noah');
	await oeffneProfil(page);
	await kachel(page, 'E-Mail').getByRole('link', { name: 'Ändern' }).click();
	await expect(page).toHaveURL(/\/profil\/email$/);
	await expect(page.getByText('Schritt 1 von 2 · Neue Adresse')).toBeVisible();
	await expect(page.getByRole('link', { name: '‹ Profil' })).toBeVisible();
	await expect(page.getByText('Dann ändert die Mitgliederverwaltung sie für dich.')).toBeVisible();

	const neu = `neu-${randomUUID()}@example.org`;
	await page.getByLabel('Neue E-Mail-Adresse').fill(neu);
	await page.getByRole('button', { name: 'Codes senden' }).click();
	const codeAlt = page.getByLabel('Code an die bisherige Adresse');
	await expect(codeAlt).toBeFocused();
	await expect(page.getByText('Schritt 2 von 2 · Bestätigen')).toBeVisible();
	await expect(page.getByText(neu, { exact: true })).toBeVisible();
	// Formularschritt: Der Link nennt den Schritt (UI-Leitbild, Unterseiten).
	await expect(page.getByRole('link', { name: '‹ Andere Adresse' })).toBeVisible();
	await pruefeBildschirm(page, info, 'profil-email-codes');

	// Je ein Code an die bisherige und an die neue Adresse; erst beide zusammen ändern die E-Mail.
	const alt = await holeMailCode(konto.email);
	const neuCode = await holeMailCode(neu);
	// Tastatur am Handy: «Weiter» springt ins nächste Feld, «Fertig» im letzten sendet ab.
	await codeAlt.fill(alt);
	await expect(codeAlt).toHaveAttribute('enterkeyhint', 'next');
	await codeAlt.press('Enter');
	const codeNeu = page.getByLabel('Code an die neue Adresse');
	await expect(codeNeu).toBeFocused();
	await expect(codeNeu).toHaveAttribute('enterkeyhint', 'done');
	await codeNeu.fill(neuCode);
	await codeNeu.press('Enter');
	await expect(page).toHaveURL(/\/profil\?email=geaendert$/);
	const hinweis = page.getByRole('status').filter({ hasText: 'E-Mail geändert.' });
	await expect(hinweis).toContainText(`Ab sofort meldest du dich mit ${neu} an.`);
	await expect(kachel(page, 'E-Mail')).toContainText(neu);
	await hinweis.getByRole('button', { name: 'Schliessen' }).click();
	await expect(hinweis).toHaveCount(0);
	await expect(page).toHaveURL(/\/profil$/);

	// Die neue Adresse ist ab sofort das Login. Nur auf dem iPhone: Die Code-Anfrage zählt gegen
	// die Grenze pro IP, die der ganze Lauf teilt.
	if (info.project.name !== 'iphone') {
		expect(fehler).toEqual([]);
		return;
	}
	await page.getByRole('button', { name: 'Abmelden' }).click();
	await expect(page).toHaveURL(/\/login$/);
	await page.getByRole('link', { name: 'Code per E-Mail anfordern' }).click();
	await page.getByLabel('E-Mail-Adresse').fill(neu);
	await page.getByRole('button', { name: 'Code schicken' }).click();
	const feld = page.getByLabel('Code aus der Mail');
	await expect(feld).toBeVisible();
	// Die Login-Mail trifft kurz nach der Antwort ein; bis dahin ist die neueste Mail die des Wechsels.
	await expect.poll(() => holeMailCode(neu), { timeout: 10_000 }).not.toBe(neuCode);
	const loginCode = await holeMailCode(neu);
	await feld.fill(loginCode);
	await page.getByRole('button', { name: 'Anmelden', exact: true }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Hoi Noah' })).toBeVisible();
	expect(fehler).toEqual([]);
});

test('Rufname setzen und löschen', async ({ page }, info) => {
	const fehler = sammleKonsolenfehler(page);
	await meldeAn(page, 'Johanna');
	await oeffneProfil(page);
	await expect(kachel(page, 'Rufname')).toContainText('nicht angegeben');

	await kachel(page, 'Rufname').getByRole('button', { name: 'Ändern' }).click();
	await expect(
		page.getByText('Freiwillig. Unter diesem Namen sehen dich die anderen im Verein.')
	).toBeVisible();
	const feld = page.getByLabel('Rufname (freiwillig)');
	await feld.fill('Hannes');
	await page.getByRole('button', { name: 'Rufname speichern' }).click();
	await expect(kachel(page, 'Rufname')).toContainText('Hannes');

	// Die Namenszeile zeigt den Rufnamen, leise dahinter den amtlichen Namen.
	const namenszeile = page.locator('p').filter({ hasText: /^Hannes Johanna/ });
	await expect(namenszeile).toBeVisible();
	await expect(namenszeile.locator('.leise').first()).toContainText('Johanna');

	// Zu lang: Meldung, nichts wird gespeichert.
	await kachel(page, 'Rufname').getByRole('button', { name: 'Ändern' }).click();
	await feld.fill('Elfzeichen!');
	await page.getByRole('button', { name: 'Rufname speichern' }).click();
	await expect(page.getByText('Höchstens 10 Zeichen.')).toBeVisible();
	await pruefeBildschirm(page, info, 'profil-rufname');
	await feld.fill('Hannes');
	await page.getByRole('button', { name: 'Rufname speichern' }).click();
	await expect(kachel(page, 'Rufname')).toContainText('Hannes');

	// Die Startseite grüsst mit dem Rufnamen.
	await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link').first().click();
	await expect(page.getByRole('heading', { level: 1, name: 'Hoi Hannes' })).toBeVisible();

	// Löschen: leer speichern, dann grüsst die Startseite wieder mit dem Vornamen.
	await oeffneProfil(page);
	await kachel(page, 'Rufname').getByRole('button', { name: 'Ändern' }).click();
	await feld.fill('');
	await page.getByRole('button', { name: 'Rufname speichern' }).click();
	await expect(kachel(page, 'Rufname')).toContainText('nicht angegeben');
	await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link').first().click();
	await expect(page.getByRole('heading', { level: 1, name: 'Hoi Johanna' })).toBeVisible();
	await pruefeBildschirm(page, info, 'start-ohne-rufname');
	expect(fehler).toEqual([]);
});
