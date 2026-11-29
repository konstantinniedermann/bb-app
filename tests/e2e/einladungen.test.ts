import { mkdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import {
	bestaetigeVerwaltungDirekt,
	legeKontoAn,
	legeRollenkontoAn,
	meldeMitSitzungAn,
	schliesseLoginHilfen
} from './hilfen/login.ts';
import { mailTexte, warteAufMail } from './hilfen/mail.ts';
import { pruefeBildschirm, sammleKonsolenfehler, wartetAufVorladen } from './hilfen/seite.ts';

// BB-FR-15: Seite «Einladungen». Die Liste zeigt die ganze gemeinsame Test-Datenbank; jeder Test
// arbeitet mit eigenen, zufälligen Nachnamen. Bestätigung der Verwaltung direkt in der Datenbank.

const BETREFF = 'Die Badibeach-App ist da';
const BILDER = process.env.SCREENSHOTS;

test.afterAll(async () => {
	await schliesseLoginHilfen();
});

type Konto = Awaited<ReturnType<typeof legeKontoAn>>;

async function oeffneEinladungen(page: Page, konto: Konto) {
	await meldeMitSitzungAn(page, konto.kontoId);
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1, name: `Hoi ${konto.vorname}` })).toBeVisible();
	await wartetAufVorladen(page);
	await bestaetigeVerwaltungDirekt(konto.kontoId);
	await page.goto('/verwaltung/einladungen');
	await expect(page.getByRole('heading', { level: 1, name: 'Einladungen' })).toBeVisible();
}

const zufall = () => `Einl${randomUUID().slice(0, 8)}`;
const waehle = (page: Page, k: Konto, nachname: string) =>
	page.getByRole('checkbox', { name: `Auswählen: ${nachname}, ${k.vorname}` }).check();

// Wie in einlesen.test.ts: Die ganzseitige Aufnahme löst in WebKit eine CSP-Meldung zum Stylesheet aus.
const ohneScreenshotStil = (fehler: string[]) =>
	BILDER ? fehler.filter((f) => !f.startsWith('Refused to apply a stylesheet')) : fehler;

async function bild(page: Page, projekt: string, name: string) {
	if (!BILDER) return;
	mkdirSync(BILDER, { recursive: true });
	await page.screenshot({ path: `${BILDER}/${name}-${projekt}.png`, fullPage: true });
}

test('BB-FR-15: Administration lädt zwei gewählte Mitglieder ein, die Mail kommt an', async ({
	page
}, info) => {
	const fehler = sammleKonsolenfehler(page);
	const nachname = zufall();
	const admin = await legeRollenkontoAn('Adele', ['mitglieder']);
	const a = await legeKontoAn('Anna', nachname);
	const b = await legeKontoAn('Bruno', nachname);
	await oeffneEinladungen(page, admin);

	await waehle(page, a, nachname);
	await waehle(page, b, nachname);
	await page.getByRole('button', { name: /^\d+ Mitglieder? einladen$/ }).click();
	const dialog = page.getByRole('dialog', { name: 'Mitglieder einladen' });
	await expect(dialog).toBeVisible();
	await pruefeBildschirm(page, info, 'einladungen-rueckfrage');
	await dialog.getByRole('button', { name: 'Einladen' }).click();

	await expect(page.getByRole('status').filter({ hasText: 'eingeladen' })).toHaveText(
		'2 eingeladen.'
	);
	for (const k of [a, b]) {
		const text = await warteAufMail(k.email, BETREFF, `Hallo ${k.vorname}`);
		expect(text).toContain('Ab sofort gibt es die App von Badibeach');
		expect(text).not.toMatch(/\b\d{6}\b/);
	}
	const zeile = page.getByRole('row').filter({ hasText: `${nachname}, Anna` });
	await expect(zeile).toContainText('eingeladen am');
	await pruefeBildschirm(page, info, 'einladungen-nach-versand');
	await bild(page, info.project.name, 'einladungen');
	expect(ohneScreenshotStil(fehler)).toEqual([]);
});

test('BB-FR-15: erneute Einladung fragt nach', async ({ page }) => {
	const nachname = zufall();
	const admin = await legeRollenkontoAn('Arno', ['mitglieder']);
	const a = await legeKontoAn('Carla', nachname);
	await oeffneEinladungen(page, admin);

	await waehle(page, a, nachname);
	await page.getByRole('button', { name: '1 Mitglied einladen' }).click();
	await page
		.getByRole('dialog', { name: 'Mitglieder einladen' })
		.getByRole('button', { name: 'Einladen' })
		.click();
	await expect(page.getByRole('status').filter({ hasText: 'eingeladen' })).toHaveText(
		'1 eingeladen.'
	);
	await warteAufMail(a.email, BETREFF, 'Hallo Carla');

	await waehle(page, a, nachname);
	await page.getByRole('button', { name: '1 Mitglied einladen' }).click();
	const dialog = page.getByRole('dialog', { name: 'Mitglieder einladen' });
	await expect(dialog).toContainText('schon eingeladen oder angemeldet');
	await dialog.getByRole('button', { name: 'Abbrechen' }).click();
	expect(await mailTexte(a.email, BETREFF)).toHaveLength(1);
});

test('BB-FR-15: ausgefiltertes Mitglied wird nicht eingeladen', async ({ page }, info) => {
	test.skip(info.project.name !== 'desktop', 'nur PC'); // skip: Filter im Titel gibt es erst ab 60rem
	const nachname = zufall();
	const anderer = zufall();
	const admin = await legeRollenkontoAn('Agnes', ['mitglieder']);
	const sichtbar = await legeKontoAn('Dora', nachname);
	const versteckt = await legeKontoAn('Emil', anderer);
	await oeffneEinladungen(page, admin);

	await waehle(page, versteckt, anderer);
	await waehle(page, sichtbar, nachname);
	await page.getByRole('button', { name: 'Name filtern' }).click();
	await page.getByLabel('Name enthält').fill(nachname);
	await page.keyboard.press('Escape');
	await page.getByRole('button', { name: '1 Mitglied einladen' }).click();
	await page
		.getByRole('dialog', { name: 'Mitglieder einladen' })
		.getByRole('button', { name: 'Einladen' })
		.click();
	await expect(page.getByRole('status').filter({ hasText: 'eingeladen' })).toHaveText(
		'1 eingeladen.'
	);
	await warteAufMail(sichtbar.email, BETREFF, 'Hallo Dora');
	expect(await mailTexte(versteckt.email, BETREFF)).toEqual([]);
});

test('BB-FR-15: bricht die Antwort ab, nachdem der Server gesendet hat, zeigt die Liste den neuen Stand', async ({
	page
}) => {
	const nachname = zufall();
	const admin = await legeRollenkontoAn('Alma', ['mitglieder']);
	const a = await legeKontoAn('Fritz', nachname);
	await oeffneEinladungen(page, admin);
	// Der Server verschickt die Mail, der Browser sieht aber einen Fehler (z. B. Netz weg).
	await page.route('**/api/admin/einladungen', async (route) => {
		if (route.request().method() !== 'POST') return route.continue();
		await route.fetch();
		await route.fulfill({ status: 503, body: '' });
	});

	await waehle(page, a, nachname);
	await page.getByRole('button', { name: '1 Mitglied einladen' }).click();
	const dialog = page.getByRole('dialog', { name: 'Mitglieder einladen' });
	await dialog.getByRole('button', { name: 'Einladen' }).click();
	await expect(dialog.getByRole('alert')).toBeVisible();
	await warteAufMail(a.email, BETREFF, 'Hallo Fritz');

	// Ein zweiter Versuch fragt nach, weil die Liste den Versand schon kennt.
	await expect(dialog).toContainText('schon eingeladen oder angemeldet');
	await dialog.getByRole('button', { name: 'Abbrechen' }).click();
	await expect(page.getByRole('row').filter({ hasText: `${nachname}, Fritz` })).toContainText(
		'eingeladen am'
	);
});
