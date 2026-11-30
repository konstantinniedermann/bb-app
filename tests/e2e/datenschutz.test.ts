import { expect, test } from '@playwright/test';
import { pruefeBildschirm, sammleKonsolenfehler } from './hilfen/seite.ts';

// DS-09: Die Datenschutzerklärung ist ohne Login erreichbar, über die Fusszeile wie die Hilfe.
test('DS-09: Datenschutzerklärung ohne Login über die Fusszeile erreichbar', async ({
	page
}, info) => {
	const fehler = sammleKonsolenfehler(page);
	await page.goto('/login');
	await page.getByRole('contentinfo').getByRole('link', { name: 'Datenschutz' }).click();
	await expect(page).toHaveURL(/\/datenschutz$/);
	await expect(
		page.getByRole('heading', { level: 1, name: 'Datenschutz in myBadibeach' })
	).toBeVisible();
	await expect(page.getByText('Entwurf: Der Vorstand gibt diesen Text noch frei.')).toBeVisible();
	await expect(page.getByText('Kein Tracking:')).toBeVisible();
	// Die Seite selbst hat keine Fusszeile (UI-Leitbild, Baustein Fusszeile).
	await expect(page.getByRole('contentinfo')).toHaveCount(0);
	await pruefeBildschirm(page, info, 'datenschutz');
	expect(fehler).toEqual([]);
});

test('Der Name im Titel der Datenschutzerklärung wird auch auf schmalem Handy nicht getrennt', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await page.goto('/datenschutz');
	const name = page.getByRole('heading', { level: 1 }).getByText('myBadibeach', { exact: true });
	// Eine Zeile: weder «my-» noch «Badi-» am Zeilenende
	expect(await name.evaluate((el) => el.getClientRects().length, null, { timeout: 5000 })).toBe(1);
});
