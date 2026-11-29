import { expect, test, type Page } from '@playwright/test';
import { MELDUNG } from '../../src/lib/login/anmelden.ts';
import { MAILANFRAGE_SCHLUESSEL } from '../../src/lib/login/mailanfrage.ts';
import {
	beendeAlleSitzungen,
	legeKontoAn,
	schliesseLoginHilfen,
	meldeMitSitzungAn
} from './hilfen/login.ts';
import { holeMailCode } from './hilfen/mail.ts';
import { startetVomSymbol } from './hilfen/geraet.ts';
import { pruefeBildschirm, sammleKonsolenfehler, wartetAufVorladen } from './hilfen/seite.ts';

// Alle Browser kommen von 127.0.0.1 an denselben Server; die Grenzen pro IP und Stunde gelten
// für den ganzen Lauf. Jeder Test braucht darum nur die nötigen Anfragen.

test.afterAll(async () => {
	await schliesseLoginHilfen();
});

/** Roher Eintrag der Mail-Anfrage im localStorage der Seite. */
function leseMailanfrage(page: Page): Promise<string | null> {
	return page.evaluate((schluessel) => localStorage.getItem(schluessel), MAILANFRAGE_SCHLUESSEL);
}

/** Öffnet das Profil über den Reiter; dort sitzt «Abmelden». */
async function oeffneProfil(page: Page) {
	await page
		.getByRole('navigation', { name: 'Hauptnavigation' })
		.getByRole('link', { name: 'Profil' })
		.click();
	await expect(page).toHaveURL(/\/profil$/);
}

/**
 * Meldet ein erfundenes Mitglied mit einer direkt angelegten Sitzung an (die Grenzen pro IP
 * reichen nur für die Tests mit echtem Code unten). Wartet am Schluss auf das Vorladen der
 * Reiter: Ein `reload` mitten hinein meldet WebKit als Konsolenfehler.
 */
async function meldeAn(page: Page, vorname: string) {
	const konto = await legeKontoAn(vorname);
	await meldeMitSitzungAn(page, konto.kontoId);
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1, name: `Hoi ${vorname}` })).toBeVisible();
	await wartetAufVorladen(page);
	return konto;
}

test('A-LOGIN-08: Login-Seite bietet den Code per E-Mail an, mit Sitzung zeigt / die Startseite', async ({
	page
}, info) => {
	const fehler = sammleKonsolenfehler(page);
	const konto = await legeKontoAn('Lea');
	// Der echte Weg führt vom Symbol zum Login; im Handy-Browser käme die Einstiegsseite (A-HILFE-02).
	await startetVomSymbol(page);
	await page.goto('/');
	await expect(page).toHaveURL(/\/login$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Anmelden' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Code per E-Mail anfordern' })).toBeVisible();
	await pruefeBildschirm(page, info, 'login');

	await meldeMitSitzungAn(page, konto.kontoId);
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1, name: 'Hoi Lea' })).toBeVisible();
	await expect(page).toHaveURL(/\/$/);
	await pruefeBildschirm(page, info, 'startseite-angemeldet');
	expect(fehler).toEqual([]);
});

test('A-LOGIN-09: nach Neuladen und in neuem Tab weiterhin angemeldet', async ({
	page,
	context
}) => {
	const fehler = sammleKonsolenfehler(page);
	await meldeAn(page, 'Nino');
	await page.reload();
	await expect(page.getByRole('heading', { level: 1, name: 'Hoi Nino' })).toBeVisible();

	const tab = await context.newPage();
	const fehlerTab = sammleKonsolenfehler(tab);
	await tab.goto('/');
	await expect(tab.getByRole('heading', { level: 1, name: 'Hoi Nino' })).toBeVisible();
	expect([...fehler, ...fehlerTab]).toEqual([]);
});

test('SI-06: Abmelden führt zur Login-Seite', async ({ page }) => {
	const fehler = sammleKonsolenfehler(page);
	await startetVomSymbol(page);
	await meldeAn(page, 'Mia');
	await oeffneProfil(page);
	await page.getByRole('button', { name: 'Abmelden' }).click();
	await expect(page).toHaveURL(/\/login$/);
	await page.goto('/');
	await expect(page).toHaveURL(/\/login$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Anmelden' })).toBeVisible();
	expect(fehler).toEqual([]);
});

test('Abmelden ohne Antwort des Servers zeigt die Störung und bleibt angemeldet', async ({
	page
}) => {
	const fehler = sammleKonsolenfehler(page);
	await meldeAn(page, 'Jonas');
	await oeffneProfil(page);
	await page.route('**/api/logout', (route) => route.fulfill({ status: 503, body: '' }));
	const taste = page.getByRole('button', { name: 'Abmelden' });
	await taste.click();
	await expect(page.getByText(MELDUNG.stoerung)).toBeVisible();
	await expect(taste).toHaveAccessibleDescription(MELDUNG.stoerung);
	await expect(page).toHaveURL(/\/profil$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Profil' })).toBeVisible();
	// Die nachgestellte 503 meldet der Browser selbst in der Konsole.
	expect(fehler.filter((f) => !/status of 503\b/.test(f))).toEqual([]);
});

test('A-LOGIN-10: Code per E-Mail, mit Neuladen zwischen Anfrage und Eingabe', async ({
	page
}, info) => {
	const fehler = sammleKonsolenfehler(page);
	const konto = await legeKontoAn('Sara');
	await page.goto('/login');
	await page.getByRole('link', { name: 'Code per E-Mail anfordern' }).click();
	await expect(page).toHaveURL(/\/login\/mail$/);
	await pruefeBildschirm(page, info, 'login-mail-adresse');

	await page.getByLabel('E-Mail-Adresse').fill(konto.email);
	await page.getByRole('button', { name: 'Code schicken' }).click();
	// UI-01 (WCAG 4.1.3): Hinweis als Statusmeldung, Fokus im neuen Feld.
	await expect(page.getByRole('status')).toHaveText(
		'Falls ein Konto zu dieser Adresse besteht, ist eine Mail unterwegs.'
	);
	await expect(page.getByLabel('Code aus der Mail')).toBeFocused();
	await pruefeBildschirm(page, info, 'login-mail-code');

	// Wechsel in die Mail-App: das iPhone lädt Badibeach danach oft neu.
	await page.reload();
	const feld = page.getByLabel('Code aus der Mail');
	await expect(feld).toBeVisible();
	const code = await holeMailCode(konto.email);

	// Ein Tippfehler: Meldung beim Feld, Fokus zurück im Feld (zählt als 1 von 10 Versuchen).
	await feld.fill(String((Number(code) + 1) % 1_000_000).padStart(6, '0'));
	await page.getByRole('button', { name: 'Anmelden', exact: true }).click();
	await expect(page.getByText(MELDUNG.mailFalsch)).toBeVisible();
	await expect(feld).toHaveAccessibleDescription(/Dieser Code stimmt nicht\. Prüf ihn/);
	await expect(feld).toBeFocused();
	await pruefeBildschirm(page, info, 'login-mail-code-falsch');

	await feld.fill(code);
	await page.getByRole('button', { name: 'Anmelden', exact: true }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Hoi Sara' })).toBeVisible();
	expect(await leseMailanfrage(page)).toBeNull();
	expect(fehler).toEqual([]);
});

// Eine Anfrage pro Projekt: die Grenze von 10 Code-Anfragen pro IP und Stunde
// gilt für den ganzen Lauf über alle drei Projekte.
test('Kaltstart mit offener Mail-Anfrage zeigt das Feld «Code aus der Mail»; «‹ Anmelden» führt zur Login-Seite', async ({
	page
}) => {
	const fehler = sammleKonsolenfehler(page);
	const konto = await legeKontoAn('Rina');
	await page.goto('/login/mail');
	await page.getByLabel('E-Mail-Adresse').fill(konto.email);
	await page.getByRole('button', { name: 'Code schicken' }).click();
	await expect(page.getByLabel('Code aus der Mail')).toBeVisible();
	expect(await leseMailanfrage(page)).toContain(konto.email);

	// iOS beendet die Startbildschirm-App beim Wechsel in die Mail-App; sie startet neu auf `/`.
	await page.goto('/');
	await expect(page).toHaveURL(/\/login\/mail$/);
	await expect(page.getByLabel('Code aus der Mail')).toBeVisible();

	// «‹ Anmelden» führt zur Login-Seite und springt nicht wieder zurück.
	await page.getByRole('link', { name: '‹ Anmelden' }).click();
	await expect(page).toHaveURL(/\/login$/);
	await expect(page.getByRole('link', { name: 'Code per E-Mail anfordern' })).toBeVisible();
	await expect(page).toHaveURL(/\/login$/);
	expect(await leseMailanfrage(page)).toContain(konto.email);
	expect(fehler).toEqual([]);
});

test('Gerätespeicher: abgelaufene Mail-Anfrage wird beim Start der App gelöscht', async ({
	page
}) => {
	const fehler = sammleKonsolenfehler(page);
	await page.goto('/login');
	// Erst fertig laden lassen; ein Neuladen mitten im Laden bricht Modul-Importe ab (WebKit).
	const titel = page.getByRole('heading', { level: 1, name: 'Anmelden' });
	await expect(titel).toBeVisible();
	await page.evaluate(
		([schluessel, eintrag]) => localStorage.setItem(schluessel, eintrag),
		[
			MAILANFRAGE_SCHLUESSEL,
			JSON.stringify({ email: 'alt@example.org', zeit: Date.now() - 16 * 60_000 })
		]
	);
	await page.reload();
	await expect(titel).toBeVisible();
	await expect.poll(() => leseMailanfrage(page)).toBeNull();
	expect(fehler).toEqual([]);
});

test('SI-07: nach beendeAlleSitzungen führt der nächste Aufruf zur Login-Seite', async ({
	page
}) => {
	const fehler = sammleKonsolenfehler(page);
	await startetVomSymbol(page);
	const konto = await meldeAn(page, 'Ueli');
	await beendeAlleSitzungen(konto.kontoId);
	await page.reload();
	await expect(page).toHaveURL(/\/login$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Anmelden' })).toBeVisible();
	expect(fehler).toEqual([]);
});
