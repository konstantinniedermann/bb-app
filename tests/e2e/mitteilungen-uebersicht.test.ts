import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import {
	legeKontoAn,
	legeRollenkontoAn,
	meldeMitSitzungAn,
	schliesseLoginHilfen
} from './hilfen/login.ts';
import { legeVereinsMitteilungAn } from './hilfen/mitteilung.ts';
import {
	nimmBildAuf,
	pruefeBildschirm,
	sammleKonsolenfehler,
	wartetAufVorladen
} from './hilfen/seite.ts';

// Übersicht der Mitteilungen für Mitglieder (BB-FR-11). Parallele Tests legen eigene Mitteilungen
// an: Geprüft wird an den eigenen, erkennbar an einer Kennung im Titel.

test.afterAll(async () => {
	await schliesseLoginHilfen();
});

async function meldeAn(page: Page, konto: Awaited<ReturnType<typeof legeKontoAn>>) {
	await meldeMitSitzungAn(page, konto.kontoId);
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1, name: `Hoi ${konto.vorname}` })).toBeVisible();
	await wartetAufVorladen(page);
}

test('BB-FR-11, BB-A-INFO-06, BB-A-AUSTAUSCH-04: Mitglied sieht angeheftete zuerst, öffnet die Übersicht und eine Mitteilung mit Link', async ({
	page
}, info) => {
	const fehler = sammleKonsolenfehler(page);
	const kennung = randomUUID().slice(0, 6);
	const vorstand = await legeRollenkontoAn('Vreni', ['vorstand'], `Vorstand${kennung}`);
	const mitglied = await legeKontoAn('Kurt', `Leser${kennung}`);
	const vorgestern = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
	await legeVereinsMitteilungAn(vorstand.mitgliedId, `Hallenschluss ${kennung}`, 'Ab Montag zu.', {
		angeheftet: true,
		gesendetAm: vorgestern
	});
	const neuId = await legeVereinsMitteilungAn(
		vorstand.mitgliedId,
		`Neues Netz ${kennung}`,
		`Das Netz auf Feld 2 ist neu.\n\nMehr dazu auf https://badibeach.example.org/netz. Danke!`
	);

	await meldeAn(page, mitglied);
	const start = page.getByRole('link', { name: new RegExp(kennung) });
	// Angeheftet steht vor der neueren, nicht angehefteten Mitteilung.
	await expect(start.first()).toContainText(`Hallenschluss ${kennung}`);
	await expect(start.first()).toContainText('angeheftet');
	await nimmBildAuf(page, info.project.name, 'mitteilungen-start');

	await page.goto('/mitteilungen');
	await expect(page.getByRole('heading', { level: 1, name: 'Mitteilungen' })).toBeVisible();
	await expect(page.getByRole('link', { name: '‹ Start' })).toBeVisible();
	const liste = page.getByRole('link', { name: new RegExp(kennung) });
	await expect(liste).toHaveCount(2);
	await expect(liste.nth(0)).toContainText(`Hallenschluss ${kennung}`);
	await expect(liste.nth(1)).toContainText(`Neues Netz ${kennung}`);
	await expect(liste.nth(1)).toContainText('Das Netz auf Feld 2 ist neu. Mehr dazu');
	await pruefeBildschirm(page, info, 'mitteilungen-uebersicht');

	await liste.nth(1).click();
	await expect(page).toHaveURL(new RegExp(`/mitteilungen/${neuId}$`));
	await expect(
		page.getByRole('heading', { level: 1, name: `Neues Netz ${kennung}` })
	).toBeVisible();
	await expect(page.getByText(`Vreni Vorstand${kennung}`)).toBeVisible();
	const text = page.getByRole('region', { name: 'Text der Mitteilung' });
	await expect(text.getByRole('paragraph')).toHaveCount(2);
	await expect(
		text.getByRole('link', { name: 'https://badibeach.example.org/netz' })
	).toHaveAttribute('href', 'https://badibeach.example.org/netz');
	// Eine Adresse wird nicht mit Bindestrich getrennt, sondern ohne Zeichen umbrochen.
	const link = text.getByRole('link', { name: 'https://badibeach.example.org/netz' });
	await expect(link).toHaveCSS('hyphens', 'manual');
	await expect(link).toHaveCSS('overflow-wrap', 'anywhere');
	await expect(page.getByRole('link', { name: '‹ Mitteilungen' })).toBeVisible();
	await pruefeBildschirm(page, info, 'mitteilung-einzeln');
	await nimmBildAuf(page, info.project.name, 'mitteilung-einzeln');
	expect(fehler).toEqual([]);
});

test('BB-FR-11: eine unbekannte Mitteilung sagt, dass es sie nicht mehr gibt', async ({ page }) => {
	const mitglied = await legeKontoAn('Kurt', `Leser${randomUUID().slice(0, 6)}`);
	await meldeAn(page, mitglied);
	await page.goto('/mitteilungen/2000000000');
	await expect(
		page.getByRole('heading', { level: 1, name: 'Mitteilung nicht gefunden' })
	).toBeVisible();
	await expect(page.getByText('Diese Mitteilung gibt es nicht mehr.')).toBeVisible();
	await page.getByRole('link', { name: 'Alle Mitteilungen' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Mitteilungen' })).toBeVisible();
});
