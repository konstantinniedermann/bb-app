import { expect, test, type Page } from '@playwright/test';
import { formatiereBriefCode } from '../../src/lib/server/login/codes.ts';
import { startetVomSymbol } from './hilfen/geraet.ts';
import { legeKontoMitBriefCodeAn, schliesseLoginHilfen } from './hilfen/login.ts';
import { legeOffenenAnlassAn } from './hilfen/anlass.ts';
import {
	klappeAuf,
	pruefeBildschirm,
	sammleKonsolenfehler,
	wartetAufVorladen
} from './hilfen/seite.ts';

// Übersichtliche Navigation (#69, UI-Leitbild «Feste Ordnung»): Reiter Start · Profil auf
// allen Seiten nach dem Login, Zurück-Link mit Ziel, Pfad in der Verwaltung.

// Alle Browser kommen von 127.0.0.1 an denselben Server; die Grenze von 10 Code-Anfragen pro IP
// und Stunde gilt für den ganzen Lauf und ist durch Login, Profil und Mitgliedschaft ausgeschöpft.
// Diese Datei fordert darum keinen Code an: Anmeldung per Brief-Code, Mail-Antworten nachgebildet.

test.afterAll(async () => {
	await schliesseLoginHilfen();
});

/** Erfundenes Mitglied meldet sich mit Brief-Code an, wie vom Symbol auf dem Startbildschirm. */
async function meldeAn(page: Page, vorname: string) {
	const konto = await legeKontoMitBriefCodeAn(vorname);
	await startetVomSymbol(page);
	await page.goto('/login');
	await page.getByLabel('Code aus dem Brief').fill(formatiereBriefCode(konto.code));
	await page.getByRole('button', { name: 'Anmelden', exact: true }).click();
	await expect(page.getByRole('heading', { level: 1, name: `Hoi ${vorname}` })).toBeVisible();
	await wartetAufVorladen(page);
	return konto;
}

const reiterleiste = (page: Page) => page.getByRole('navigation', { name: 'Hauptnavigation' });
const reiter = (page: Page, name: 'Start' | 'Profil') =>
	reiterleiste(page).getByRole('link', { name, exact: true });

test.describe('Mitglieder-App', () => {
	test.skip(({ isMobile }) => !isMobile, 'nur Handy'); // skip: Die Reiter unten sind fürs Handy; am PC stehen sie in der Kopfleiste, das prüft bewegung.test.ts

	test('#69: zwei Reiter Start · Profil', async ({ page }) => {
		await meldeAn(page, 'Nora');
		await expect(reiterleiste(page).getByRole('link')).toHaveText(['Start', 'Profil']);
	});

	test('#69: Reiter stehen auf Unterseiten, der Bereich ist markiert', async ({ page }, info) => {
		const fehler = sammleKonsolenfehler(page);
		const konto = await meldeAn(page, 'Olga');
		await page.goto('/profil/email');
		await expect(reiterleiste(page)).toBeVisible();
		await expect(reiter(page, 'Profil')).toHaveAttribute('aria-current', 'page');
		await pruefeBildschirm(page, info, 'navigation-email-aendern');

		const anlass = await legeOffenenAnlassAn(konto.mitgliedId, 'Probeanlass Navigation');
		await page.goto(`/anlass/${anlass}`);
		await expect(
			page.getByRole('heading', { level: 1, name: 'Probeanlass Navigation' })
		).toBeVisible();
		await expect(reiter(page, 'Start')).toHaveAttribute('aria-current', 'page');
		expect(fehler).toEqual([]);
	});

	test('#69: Reiter nochmals antippen führt zur obersten Seite des Bereichs', async ({ page }) => {
		await meldeAn(page, 'Pia');
		await page.goto('/profil/email');
		await expect(reiter(page, 'Profil')).toBeVisible();
		await reiter(page, 'Profil').click();
		await expect(page).toHaveURL(/\/profil$/);
	});

	test('#69: Hilfe mit Sitzung zeigt die Reiter, Start ist markiert', async ({ page }) => {
		await meldeAn(page, 'Rita');
		await page.getByRole('contentinfo').getByRole('link', { name: 'Hilfe' }).click();
		await expect(page).toHaveURL(/\/hilfe$/);
		await expect(reiter(page, 'Start')).toHaveAttribute('aria-current', 'page');
	});

	test('#69: Hilfe ohne Sitzung zeigt keine Reiter und führt zum Anmelden', async ({ page }) => {
		await startetVomSymbol(page);
		await page.goto('/hilfe');
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		await expect(reiterleiste(page)).toHaveCount(0);
		await page.getByRole('link', { name: '‹ Anmelden' }).click();
		await expect(page).toHaveURL(/\/login$/);
	});

	test('#69: Zurück nennt sein Ziel', async ({ page }) => {
		const konto = await meldeAn(page, 'Sina');
		const anlass = await legeOffenenAnlassAn(konto.mitgliedId, 'Probeanlass Zurück');
		await page.goto(`/anlass/${anlass}`);
		await page.getByRole('link', { name: '‹ Start' }).click();
		await expect(page.getByRole('heading', { level: 1, name: 'Hoi Sina' })).toBeVisible();

		await page.goto('/profil/email');
		await page.getByRole('link', { name: '‹ Profil' }).click();
		await expect(page).toHaveURL(/\/profil$/);
	});

	test('#69: Reiter antippen mit ungespeicherten Änderungen fragt zurück', async ({ page }) => {
		await meldeAn(page, 'Yara');
		await page.goto('/profil');
		await klappeAuf(page, 'Meine Angaben');
		await page
			.locator('.kachel', { hasText: 'Telefon' })
			.getByRole('button', { name: 'Ändern' })
			.click();
		const telefon = page.getByLabel('Telefon (freiwillig)');
		await telefon.fill('000 000 00 70');
		// Bei offener Tastatur sind die Reiter weg (UI-Leitbild); zuerst die Tastatur schliessen.
		await telefon.blur();

		await reiter(page, 'Start').click();
		const rueckfrage = page.getByRole('dialog', {
			name: 'Nicht gespeichert – trotzdem verlassen?'
		});
		await expect(rueckfrage).toBeVisible();
		await rueckfrage.getByRole('button', { name: 'Abbrechen' }).click();
		await expect(page).toHaveURL(/\/profil$/);
		await expect(telefon).toHaveValue('000 000 00 70');

		await reiter(page, 'Start').click();
		await expect(rueckfrage).toBeVisible();
		await rueckfrage.getByRole('button', { name: 'Verlassen' }).click();
		await expect(page.getByRole('heading', { level: 1, name: 'Hoi Yara' })).toBeVisible();
	});
});

test.describe('am PC', () => {
	test.skip(({ isMobile }) => isMobile, 'nur PC'); // skip: Die Reiter unten am Handy prüft «Mitglieder-App» oben
	test('#69: Reiter in der Kopfleiste auch auf Unterseiten', async ({ page }) => {
		await meldeAn(page, 'Ada');
		await page.goto('/profil/email');
		await expect(reiterleiste(page).getByRole('link')).toHaveText(['Start', 'Profil']);
		await expect(reiter(page, 'Profil')).toHaveAttribute('aria-current', 'page');
		await reiter(page, 'Start').click();
		await expect(page).toHaveURL(/\/$/);
		await expect(reiter(page, 'Start')).toHaveAttribute('aria-current', 'page');
	});

	test('PC: Reiter mit Symbol mittig in der Kopfleiste, aktiver als Pille', async ({
		page
	}, info) => {
		test.skip(info.project.name !== 'desktop', 'nur Desktop'); // skip: Fensterbreite und Mitte sind nur dort fest
		await meldeAn(page, 'Mia');
		await page.goto('/profil');
		await expect(page.locator('nav.reiter a .symbol')).toHaveCount(2);
		for (const symbol of await page.locator('nav.reiter a .symbol').all()) {
			await expect(symbol).toBeVisible();
		}
		const leiste = (await page.locator('nav.reiter').boundingBox())!;
		const kopf = (await page.locator('header.kopf').boundingBox())!;
		const fenster = page.viewportSize()!;
		expect(Math.abs(leiste.x + leiste.width / 2 - fenster.width / 2)).toBeLessThanOrEqual(2);
		expect(leiste.y).toBeGreaterThanOrEqual(kopf.y);
		expect(leiste.y + leiste.height).toBeLessThanOrEqual(kopf.y + kopf.height);
		await expect(reiter(page, 'Profil')).toHaveAttribute('aria-current', 'page');
		const hintergrund = (name: 'Start' | 'Profil') =>
			reiter(page, name).evaluate((a) => getComputedStyle(a).backgroundColor);
		expect(await hintergrund('Profil')).not.toBe(await hintergrund('Start'));
		// Die Gruppe «Wappen + MyTCO» schneidet nichts ab: Fokusrahmen und Tippfläche des Wappens bleiben
		await page.getByRole('link', { name: 'Zur Startseite' }).focus();
		expect(
			await page
				.locator('.kopf-marke')
				.evaluate((e) => [getComputedStyle(e).overflowX, getComputedStyle(e).overflowY])
		).toEqual(['visible', 'visible']);
		await pruefeBildschirm(page, info, 'pc-reiter-kopfleiste');
	});
});

// Titel in der Kopfleiste (UI-Leitbild): erscheint, sobald das <h1> oben aus dem Bild scrollt.
test.describe('Titel in der Kopfleiste', () => {
	const titel = (page: Page) => page.locator('.kopf-titel');
	const sichtbar = (page: Page) => expect(titel(page)).toHaveAttribute('data-sichtbar', '');
	const unsichtbar = (page: Page) => expect(titel(page)).not.toHaveAttribute('data-sichtbar', '');
	// Der Rollbereich scrollt, nicht das Dokument.
	const scrolle = (page: Page, nach: 'unten' | 'oben') =>
		page.locator('.rollbereich').evaluate((e, n) => {
			e.scrollTop = n === 'unten' ? e.scrollHeight : 0;
		}, nach);

	test('Titel blendet beim Scrollen in die Kopfleiste über', async ({ page }) => {
		await meldeAn(page, 'Vera');
		await page.setViewportSize({ width: page.viewportSize()!.width, height: 300 });
		await page.goto('/profil');
		await expect(page.getByRole('heading', { level: 1, name: 'Profil' })).toBeVisible();
		await unsichtbar(page);
		await scrolle(page, 'unten');
		await sichtbar(page);
		await expect(titel(page)).toHaveText('Profil');
		await expect(titel(page)).toHaveAttribute('aria-hidden', 'true');
		await scrolle(page, 'oben');
		await unsichtbar(page);
	});

	test('Langer Titel in der Kopfleiste bleibt einzeilig', async ({ page }) => {
		const konto = await meldeAn(page, 'Wanda');
		const lang = 'Grillabend mit dem ganzen Verein und allen Freunden auf der Anlage am See'.padEnd(
			80,
			'!'
		);
		expect(lang).toHaveLength(80);
		const anlass = await legeOffenenAnlassAn(konto.mitgliedId, lang);
		await page.setViewportSize({ width: page.viewportSize()!.width, height: 400 });
		await page.goto(`/anlass/${anlass}`);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		const kopf = page.locator('header.kopf');
		const leiste = page.locator('nav.reiter');
		const hoehe = (await kopf.boundingBox())!.height;
		const reiterX = (await leiste.boundingBox())!.x;
		const wappenX = (await page.locator('.kopf-wappen').boundingBox())!.x;
		await scrolle(page, 'unten');
		await sichtbar(page);
		await expect(titel(page)).toHaveText(lang);
		expect((await kopf.boundingBox())!.height).toBe(hoehe);
		expect((await page.locator('.kopf-wappen').boundingBox())!.x).toBe(wappenX);
		const masse = await titel(page).evaluate((e) => ({
			gekuerzt: e.scrollWidth > e.clientWidth,
			hoehe: e.getBoundingClientRect().height,
			zeile: parseFloat(getComputedStyle(e).lineHeight)
		}));
		expect(masse.gekuerzt).toBe(true);
		expect(masse.hoehe).toBeLessThan(masse.zeile * 1.6);
		// Am PC stehen die Reiter oben in der Kopfleiste und bleiben, wo sie sind.
		if (await kopf.locator('nav.reiter').count()) {
			expect((await leiste.boundingBox())!.x).toBe(reiterX);
		}
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
		).toBe(true);
	});

	test('Neuer Titel ohne Seitenwechsel', async ({ page }) => {
		await meldeAn(page, 'Xenia');
		await page.setViewportSize({ width: page.viewportSize()!.width, height: 400 });
		await page.goto('/profil/email');
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		// Kein echter Code: die Antwort des Servers ist nachgebildet (Grenze pro IP, s. Kopf).
		await page.route('**/api/profil/email', (route) => route.fulfill({ status: 202, json: {} }));
		await page.getByLabel('Neue E-Mail-Adresse').fill(`neu-${Date.now()}@example.org`);
		await page.getByRole('button', { name: 'Codes senden' }).click();
		await expect(
			page.getByRole('heading', { level: 1, name: 'Zwei Codes eintippen' })
		).toBeVisible();
		await scrolle(page, 'unten');
		await sichtbar(page);
		await expect(titel(page)).toHaveText('Zwei Codes eintippen');
	});

	test('Zurück an gespeicherte Stelle zeigt den Titel sofort', async ({ page }) => {
		await meldeAn(page, 'Yara');
		await page.setViewportSize({ width: page.viewportSize()!.width, height: 250 });
		await page.goto('/profil');
		await expect(page.getByRole('heading', { level: 1, name: 'Profil' })).toBeVisible();
		await klappeAuf(page, 'Meine Angaben');
		await scrolle(page, 'unten');
		await sichtbar(page);
		// Das <h1> liegt weit über der Kopfleiste, die Prüfung hängt also nicht von einem Link ab.
		const abstand = await page.evaluate(
			() =>
				document.querySelector('.rollbereich')!.getBoundingClientRect().top -
				document.querySelector('main h1')!.getBoundingClientRect().bottom
		);
		expect(abstand).toBeGreaterThan(100);
		await page
			.locator('.kachel', { hasText: 'E-Mail' })
			.getByRole('link', { name: 'Ändern' })
			.click();
		await expect(page).toHaveURL(/\/profil\/email$/);
		await unsichtbar(page);
		await page.getByRole('link', { name: '‹ Profil' }).click();
		await expect(page).toHaveURL(/\/profil$/);
		// ohne erneutes Scrollen
		await sichtbar(page);
		await expect(titel(page)).toHaveText('Profil');
	});
});
