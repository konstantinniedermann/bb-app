import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import {
	bestaetigeVerwaltungDirekt,
	legeKontoAn,
	legeRollenkontoAn,
	schliesseLoginHilfen,
	meldeMitSitzungAn
} from './hilfen/login.ts';
import { legeOffenenAnlassAn, meldeZumAnlass } from './hilfen/anlass.ts';
import { holeMailCode } from './hilfen/mail.ts';
import {
	klappeAuf,
	nimmBildAuf,
	pruefeBildschirm,
	sammleKonsolenfehler,
	waehleAktion,
	wartetAufVorladen
} from './hilfen/seite.ts';
import { MAILPIT_URL } from './hilfen/umgebung.ts';

// Mitteilungen der Verwaltung (FR-42, FR-43). Gesendet wird nur an Mitglieder, die der Test selbst
// anlegt (Empfänger «Kommen» an einem eigenen Anlass): Eine Mitteilung an alle ginge auch an die
// Konten paralleler Tests, die gerade auf ihren Login-Code in Mailpit warten.

test.afterAll(async () => {
	await schliesseLoginHilfen();
});

type Konto = Awaited<ReturnType<typeof legeRollenkontoAn>>;

async function meldeAn(page: Page, konto: Konto) {
	await meldeMitSitzungAn(page, konto.kontoId);
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1, name: `Hoi ${konto.vorname}` })).toBeVisible();
	// Die Reiter laden den Code ihrer Seiten vor; ein folgendes page.goto bräche das ab.
	await wartetAufVorladen(page);
}

/** Schickt den Admin-Code, liest ihn aus Mailpit und bestätigt (SI-08); `ziel`: erste Seite. */
async function bestaetige(page: Page, konto: Konto, ziel: RegExp, titel: string) {
	await expect(page.getByRole('heading', { level: 1, name: 'Verwaltung öffnen' })).toBeVisible();
	await page.getByRole('button', { name: 'Code schicken' }).click();
	await page.getByLabel('Code aus der Mail').fill(await holeMailCode(konto.email));
	await page.getByRole('button', { name: 'Bestätigen' }).click();
	await expect(page).toHaveURL(ziel);
	// Erst weiter, wenn die Seite steht: ein folgendes page.goto bricht sonst die laufende
	// Zugangsprüfung ab, und WebKit unter Linux meldet das als Konsolenfehler.
	await expect(page.getByRole('heading', { level: 1, name: titel })).toBeVisible();
}

/** Meldet an und öffnet die Verwaltung; `erste`: die Seite, auf der sie landet. */
async function oeffneVerwaltung(
	page: Page,
	konto: Konto,
	erste = { url: /\/verwaltung\/mitglieder$/, titel: 'Mitglieder' }
) {
	await meldeAn(page, konto);
	await page.goto('/verwaltung');
	await bestaetige(page, konto, erste.url, erste.titel);
}

// Wer nur Vorstand ist, landet in der Verwaltung bei den Mitteilungen (BB-RR-05).
const NUR_VORSTAND = { url: /\/verwaltung\/mitteilungen$/, titel: 'Mitteilungen' };

const seitenleiste = (page: Page) => page.getByRole('navigation', { name: 'Verwaltung' });
// Auf der Seite des Anlasses heissen auch dessen Felder «Titel»; darum alles in der Karte.
const neu = (page: Page) => page.getByRole('region', { name: 'Neue Mitteilung' });
const sendenTaste = (page: Page) => neu(page).getByRole('button', { name: 'Senden', exact: true });

/** Zum Anlass über die Links der Verwaltung, wie ein Admin dorthin kommt. */
async function oeffneAnlass(page: Page, titel: string) {
	await seitenleiste(page).getByRole('link', { name: 'Anlässe' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Anlässe' })).toBeVisible();
	await page.getByRole('link', { name: titel, exact: true }).click();
	await expect(page.getByRole('heading', { level: 1, name: titel })).toBeVisible();
}

/** Wartet auf die Mail an `adresse` und gibt ihren Betreff zurück. */
async function holeBetreff(adresse: string, wartezeitMs = 15_000): Promise<string> {
	const suche = new URL('/api/v1/search', MAILPIT_URL);
	suche.searchParams.set('query', `to:"${adresse}"`);
	const ende = Date.now() + wartezeitMs;
	while (Date.now() < ende) {
		const antwort = await fetch(suche);
		if (antwort.ok) {
			const { messages } = (await antwort.json()) as { messages: { Subject: string }[] };
			if (messages.length > 0) return messages[0].Subject;
		}
		await new Promise((r) => setTimeout(r, 250));
	}
	throw new Error('Keine Mail in Mailpit angekommen');
}

/** Eigener Anlass, auf den genau ein eigenes Mitglied mit «kommt» geantwortet hat. */
async function anlassMitEinemGast(admin: Konto) {
	const titel = `GV ${randomUUID().slice(0, 8)}`;
	const nachname = `Probe${randomUUID().slice(0, 6)}`;
	const gast = await legeKontoAn('Hugo', nachname);
	const anlassId = await legeOffenenAnlassAn(admin.mitgliedId, titel);
	await meldeZumAnlass(anlassId, gast.mitgliedId, 'kommt');
	return { titel, anlassId, gast, name: `${nachname}, Hugo` };
}

test('FR-42: Vorstand wählt Erinnerung, sieht Vorschau mit Zahl und Namen, sendet nach Rückfrage, Verlauf zeigt den Eintrag', async ({
	page
}, info) => {
	test.setTimeout(90_000);
	const fehler = sammleKonsolenfehler(page);
	const admin = await legeRollenkontoAn('Mona', ['admin', 'vorstand']);
	const { titel, gast, name } = await anlassMitEinemGast(admin);

	await oeffneVerwaltung(page, admin);
	await oeffneAnlass(page, titel);
	await expect(page.getByText('Noch keine Mitteilungen.', { exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Neue Mitteilung' }).click();
	await neu(page).getByRole('button', { name: 'Erinnerung', exact: true }).click();

	// Die Vorlage ist ausgefüllt, die Erinnerung geht vorgewählt an alle ohne Antwort.
	const betreff = `Erinnerung: ${titel}`;
	await expect(neu(page).getByLabel('Titel')).toHaveValue(betreff);
	await expect(neu(page).getByLabel('Text')).toHaveValue(
		/^GV .*: Bitte melde dich bis .* an oder ab\.$/
	);
	await expect(page.getByText(`${betreff.length} von 80 Zeichen`)).toBeVisible();
	await expect(
		page.getByText(
			'Keine sensiblen Infos wie z. B. Namen, Telefonnummern oder Resultate: Die Mitteilung kann auf dem Sperrbildschirm stehen'
		)
	).toBeVisible();
	await expect(neu(page).getByLabel('Noch keine Antwort')).toBeChecked();
	await expect(neu(page).getByLabel('Push, sonst E-Mail')).toBeChecked();
	await expect(sendenTaste(page)).toBeDisabled();
	await neu(page).getByLabel('Kommen', { exact: true }).check();

	await neu(page).getByRole('button', { name: 'Vorschau' }).click();
	await expect(page.getByText('1 Mitglied: 0 per Push, 1 per E-Mail')).toBeVisible();
	await klappeAuf(page, 'Namen');
	await expect(neu(page).getByRole('listitem').filter({ hasText: name })).toBeVisible();
	await expect(sendenTaste(page)).toBeEnabled();
	await pruefeBildschirm(page, info, 'mitteilung-vorschau');

	// Eine Änderung nach der Vorschau verwirft sie; Senden geht erst wieder mit neuer Vorschau.
	await neu(page).getByLabel('Push und E-Mail an alle').check();
	await expect(page.getByText('1 Mitglied:')).toHaveCount(0);
	await expect(sendenTaste(page)).toBeDisabled();
	await neu(page).getByLabel('Push, sonst E-Mail').check();
	await neu(page).getByRole('button', { name: 'Vorschau' }).click();
	await expect(page.getByText('1 Mitglied: 0 per Push, 1 per E-Mail')).toBeVisible();

	// Rückfrage: Abbrechen schickt nichts.
	await sendenTaste(page).click();
	const rueckfrage = page.getByRole('dialog', { name: 'Jetzt an 1 Mitglied senden?' });
	await expect(rueckfrage).toBeVisible();
	// Spec A7: Die Rückfrage nennt die Empfänger in Worten.
	await expect(rueckfrage).toContainText('An: Kommen');
	await pruefeBildschirm(page, info, 'mitteilung-rueckfrage');
	await rueckfrage.getByRole('button', { name: 'Abbrechen' }).click();
	await expect(rueckfrage).toBeHidden();
	await sendenTaste(page).click();
	await rueckfrage.getByRole('button', { name: 'Senden' }).click();

	await expect(page.getByText('Gesendet: 0 per Push, 1 per E-Mail.')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Neue Mitteilung' })).toBeVisible();
	const zeile = page.getByRole('region', { name: 'Verlauf der Mitteilungen' }).getByRole('row');
	await expect(zeile).toHaveCount(2);
	await expect(zeile.nth(1)).toContainText(betreff);
	await expect(zeile.nth(1)).toContainText('Muster, Mona');
	await expect(zeile.nth(1)).toContainText('Kommen');
	await expect(zeile.nth(1)).toContainText('Push, sonst E-Mail');
	await expect(zeile.nth(1)).toContainText('0 per Push, 1 per E-Mail');
	// Spec Ziel 12: keine Namen der Empfänger im Verlauf.
	await expect(zeile.nth(1)).not.toContainText(name);
	// PC: Titel und Text stehen in einer Zeile, die Zeile hat keine Tasten (≤ 48 hoch).
	if (info.project.name === 'desktop') {
		expect((await zeile.nth(1).boundingBox())?.height).toBeLessThanOrEqual(48);
	}
	await pruefeBildschirm(page, info, 'mitteilung-verlauf');

	// DS-05: eine eigene Mail an den Gast, Betreff = Titel.
	expect(await holeBetreff(gast.email)).toBe(betreff);
	expect(fehler).toEqual([]);
});

test('FR-42: Senden-Taste ist während des Sendens gesperrt', async ({ page }) => {
	test.setTimeout(60_000);
	const fehler = sammleKonsolenfehler(page);
	const admin = await legeRollenkontoAn('Mona', ['admin', 'vorstand']);
	const { titel, gast } = await anlassMitEinemGast(admin);

	await oeffneVerwaltung(page, admin);
	await oeffneAnlass(page, titel);
	await page.getByRole('button', { name: 'Neue Mitteilung' }).click();
	await neu(page).getByRole('button', { name: 'Leer anfangen' }).click();
	await expect(neu(page).getByLabel('Titel')).toHaveValue('');
	await neu(page).getByLabel('Titel').fill('Platz gesperrt');
	await neu(page).getByLabel('Text').fill('Heute bleibt Platz 2 wegen Arbeiten zu.');
	await neu(page).getByLabel('Kommen', { exact: true }).check();
	await neu(page).getByRole('button', { name: 'Vorschau' }).click();
	await expect(page.getByText('1 Mitglied: 0 per Push, 1 per E-Mail')).toBeVisible();

	// Der Server antwortet erst, wenn der Test es erlaubt.
	let freigeben = () => {};
	const freigegeben = new Promise<void>((r) => (freigeben = r));
	let anfragen = 0;
	await page.route('**/api/admin/anlaesse/*/mitteilungen/senden', async (route) => {
		anfragen++;
		await freigegeben;
		await route.continue();
	});

	await sendenTaste(page).click();
	await page
		.getByRole('dialog', { name: 'Jetzt an 1 Mitglied senden?' })
		.getByRole('button', { name: 'Senden' })
		.click();
	const wartet = page.getByRole('button', { name: 'Wird gesendet …' });
	await expect(wartet).toBeDisabled();
	await expect(page.getByText('Das kann bis zu einer Minute dauern.')).toBeVisible();
	await expect(neu(page).getByLabel('Titel')).toBeDisabled();
	await expect(neu(page).getByRole('button', { name: 'Vorschau' })).toBeDisabled();
	await wartet.click({ force: true });
	freigeben();

	await expect(page.getByText('Gesendet: 0 per Push, 1 per E-Mail.')).toBeVisible();
	expect(anfragen).toBe(1);
	expect(await holeBetreff(gast.email)).toBe('Platz gesperrt');
	expect(fehler).toEqual([]);
});

test('BB-FR-12: allgemeine Mitteilung an den Verein', async ({ page }, info) => {
	const fehler = sammleKonsolenfehler(page);
	const admin = await legeRollenkontoAn('Mona', ['vorstand']);
	// Schon auf den Mitteilungen: ein Klick auf denselben Link lüde die Seite neu (Fokus geht verloren).
	await oeffneVerwaltung(page, admin, NUR_VORSTAND);

	// Ohne Vorlage gleich das leere Formular; an alle aktiven Mitglieder, ohne Auswahl (BB-FR-12).
	await page.getByRole('button', { name: 'Neue Mitteilung' }).click();
	await expect(neu(page).getByLabel('Titel')).toBeFocused();
	await expect(neu(page).getByText('An alle aktiven Mitglieder.')).toBeVisible();
	await expect(neu(page).getByRole('radio', { name: 'Alle aktiven Mitglieder' })).toHaveCount(0);
	await expect(neu(page).getByLabel('Kommen', { exact: true })).toHaveCount(0);
	// Verschickt wird nur auf Wunsch.
	await expect(neu(page).getByLabel('Kein Versand', { exact: true })).toBeChecked();
	await neu(page).getByLabel('Titel').fill('Clubhaus offen');
	await neu(page).getByLabel('Text').fill('Ab Samstag ist das Clubhaus wieder offen.');
	await neu(page).getByLabel('Push und E-Mail an alle').check();
	await neu(page).getByRole('button', { name: 'Vorschau' }).click();
	// Spec Ziel 11, Weg «an alle»: wer Push hat, bekommt beides.
	await expect(
		page.getByText(/^\d+ Mitglieder: \d+ per Push und E-Mail, \d+ nur per E-Mail/)
	).toBeVisible();
	await pruefeBildschirm(page, info, 'mitteilung-verein-vorschau');

	// Der Versand an alle aktiven Mitglieder ist in verwaltung-schnittstellen.db.test.ts belegt; hier
	// antwortet ein Ersatz, damit keine Mail an Konten paralleler Tests geht.
	// Der erste Versuch scheitert unterwegs: Die Mitteilung kann trotzdem schon draussen sein.
	let anfrage: unknown = null;
	let versuche = 0;
	await page.route('**/api/admin/mitteilungen/senden', async (route) => {
		versuche++;
		anfrage = route.request().postDataJSON();
		if (versuche === 1) {
			await route.fulfill({ status: 502, body: 'Bad Gateway' });
			return;
		}
		await route.fulfill({
			status: 201,
			json: { push: 0, mails: 3, ersatzMails: 0, nichtErreichbar: 1 }
		});
	});
	await sendenTaste(page).click();
	await page.getByRole('dialog').getByRole('button', { name: 'Senden' }).click();
	await expect(neu(page).getByRole('alert')).toContainText(
		'Prüfe den Verlauf, bevor du es erneut versuchst.'
	);
	await sendenTaste(page).click();
	await page.getByRole('dialog').getByRole('button', { name: 'Senden' }).click();
	await expect(
		page.getByText('Gesendet: 0 per Push, 3 per E-Mail, nicht erreichbar: 1.')
	).toBeVisible();
	expect(anfrage).toEqual({
		titel: 'Clubhaus offen',
		text: 'Ab Samstag ist das Clubhaus wieder offen.',
		auswahl: 'alle',
		weg: 'push-und-mail'
	});
	// Nur die vorgetäuschte 502 steht in der Konsole.
	expect(fehler.filter((f) => !/status of 502\b/.test(f))).toEqual([]);
});

test('FR-43: Eingabe während der Vorschau verwirft die späte Antwort, Senden bleibt gesperrt', async ({
	page
}) => {
	const fehler = sammleKonsolenfehler(page);
	const admin = await legeRollenkontoAn('Mona', ['vorstand']);
	// Schon auf den Mitteilungen: ein Klick auf denselben Link lüde die Seite neu (Fokus geht verloren).
	await oeffneVerwaltung(page, admin, NUR_VORSTAND);
	await page.getByRole('button', { name: 'Neue Mitteilung' }).click();
	await neu(page).getByLabel('Titel').fill('Clubhaus offen');
	await neu(page).getByLabel('Text').fill('Ab Samstag offen.');
	await neu(page).getByLabel('Push, sonst E-Mail').check();

	// Die Antwort der Vorschau kommt erst, nachdem der Text schon geändert ist.
	let freigeben = () => {};
	const freigegeben = new Promise<void>((r) => (freigeben = r));
	let angekommen = () => {};
	const unterwegs = new Promise<void>((r) => (angekommen = r));
	await page.route('**/api/admin/mitteilungen/vorschau', async (route) => {
		angekommen();
		await freigegeben;
		await route.continue();
	});
	const antwort = page.waitForResponse('**/api/admin/mitteilungen/vorschau');
	await neu(page).getByRole('button', { name: 'Vorschau' }).click();
	await unterwegs;
	await neu(page).getByLabel('Text').fill('Ab Sonntag offen.');
	freigeben();
	await antwort;
	await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));

	await expect(neu(page).getByText(/^\d+ Mitglied(er)?:/)).toHaveCount(0);
	await expect(sendenTaste(page)).toBeDisabled();
	await expect(page.getByText('Senden geht nach der Vorschau.')).toBeVisible();

	// Eine neue Vorschau gilt; gesendet wird genau, was sie zeigte.
	await page.unroute('**/api/admin/mitteilungen/vorschau');
	await neu(page).getByRole('button', { name: 'Vorschau' }).click();
	await expect(neu(page).getByText(/^\d+ Mitglied(er)?:/)).toBeVisible();
	let anfrage: unknown = null;
	await page.route('**/api/admin/mitteilungen/senden', async (route) => {
		anfrage = route.request().postDataJSON();
		await route.fulfill({
			status: 201,
			json: { push: 0, mails: 1, ersatzMails: 0, nichtErreichbar: 0 }
		});
	});
	await sendenTaste(page).click();
	await page.getByRole('dialog').getByRole('button', { name: 'Senden' }).click();
	await expect(page.getByText('Gesendet: 0 per Push, 1 per E-Mail.')).toBeVisible();
	expect(anfrage).toMatchObject({ titel: 'Clubhaus offen', text: 'Ab Sonntag offen.' });
	expect(fehler).toEqual([]);
});

test('BB-RR-05: Administration ohne Vorstand sieht die Mitteilungen an den Verein nicht, am Anlass nur den Verlauf', async ({
	page
}, info) => {
	const fehler = sammleKonsolenfehler(page);
	const administration = await legeRollenkontoAn('Theo', ['admin']);
	const { titel } = await anlassMitEinemGast(administration);
	await oeffneVerwaltung(page, administration);
	await expect(seitenleiste(page).getByRole('link', { name: 'Mitteilungen' })).toHaveCount(0);
	await page.goto('/verwaltung/mitteilungen');
	await expect(page).toHaveURL(/\/verwaltung\/mitglieder$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Mitglieder' })).toBeVisible();

	// Den Verlauf eines Anlasses liest die Administration (ruht mit den Anlässen, Etappe 5); senden
	// darf nur der Vorstand.
	await oeffneAnlass(page, titel);
	await expect(page.getByRole('heading', { level: 2, name: 'Mitteilungen' })).toBeVisible();
	await expect(page.getByText('Noch keine Mitteilungen.', { exact: true })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Neue Mitteilung' })).toHaveCount(0);
	await pruefeBildschirm(page, info, 'administration-anlass-mitteilungen');
	expect(fehler).toEqual([]);
});

/** Meldet an (Sitzung direkt angelegt) und bestätigt die Verwaltung direkt, ohne Mail-Code (Budget pro IP). */
async function oeffneVerwaltungDirekt(page: Page, konto: Konto, ziel: string, titel: string) {
	await meldeAn(page, konto);
	await bestaetigeVerwaltungDirekt(konto.kontoId);
	await page.goto(ziel);
	await expect(page.getByRole('heading', { level: 1, name: titel })).toBeVisible();
}

test('BB-FR-10, BB-FR-12, BB-A-INFO-01, BB-A-INFO-02, BB-A-INFO-03, BB-A-INFO-04, BB-A-INFO-05: Vorstand veröffentlicht ohne Versand, bearbeitet, heftet an und löscht', async ({
	page
}, info) => {
	test.setTimeout(90_000);
	const fehler = sammleKonsolenfehler(page);
	const vorstand = await legeRollenkontoAn('Mona', ['vorstand']);
	await oeffneVerwaltungDirekt(page, vorstand, '/verwaltung/mitteilungen', 'Mitteilungen');
	const kennung = randomUUID().slice(0, 8);
	const titel = `Sommerfest ${kennung}`;

	await page.getByRole('button', { name: 'Neue Mitteilung' }).click();
	await neu(page).getByLabel('Titel').fill(titel);
	await neu(page).getByLabel('Text').fill('Am Samstag grillieren wir.\n\nBitte Salat mitbringen.');
	await expect(neu(page).getByLabel('Kein Versand', { exact: true })).toBeChecked();
	// Ohne Versand gibt es keine Vorschau der Empfänger, auch nicht mit Enter im Titel.
	await expect(neu(page).getByRole('button', { name: 'Vorschau' })).toHaveCount(0);
	let vorschauen = 0;
	page.on('request', (r) => {
		if (r.url().endsWith('/api/admin/mitteilungen/vorschau')) vorschauen++;
	});
	await neu(page).getByLabel('Titel').press('Enter');
	await neu(page).getByRole('button', { name: 'Veröffentlichen', exact: true }).click();
	const rueckfrage = page.getByRole('dialog', { name: 'Jetzt veröffentlichen?' });
	await expect(rueckfrage).toContainText('Verschickt wird nichts.');
	await rueckfrage.getByRole('button', { name: 'Veröffentlichen' }).click();
	await expect(page.getByText('Veröffentlicht, ohne Versand.')).toBeVisible();
	expect(vorschauen).toBe(0);

	await expect(page.getByRole('heading', { level: 2, name: 'Verlauf' })).toBeVisible();
	const zeilen = page.getByRole('region', { name: 'Verlauf der Mitteilungen' }).getByRole('row');
	const zeile = zeilen.filter({ hasText: kennung });
	await expect(zeile).toContainText('Kein Versand');
	// Ohne Versand gibt es keine Zahlen: nicht «0 per Push», das sähe wie ein Fehlschlag aus.
	await expect(zeile).toContainText('nur in der App');
	await expect(zeile).not.toContainText('per Push');
	await pruefeBildschirm(page, info, 'mitteilung-verlauf-pflege');

	// Bearbeiten: neuer Titel, verschickt wird nichts neu.
	await waehleAktion(page, zeile, 'Bearbeiten');
	const bearbeiten = page.getByRole('dialog', { name: 'Mitteilung bearbeiten' });
	await expect(bearbeiten.getByLabel('Titel')).toHaveValue(titel);
	await expect(bearbeiten).toContainText('Verschickt wird nichts neu.');
	await bearbeiten.getByLabel('Titel').fill(`Grillfest ${kennung}`);
	await pruefeBildschirm(page, info, 'mitteilung-bearbeiten');
	await nimmBildAuf(page, info.project.name, 'mitteilung-bearbeiten');
	await bearbeiten.getByRole('button', { name: 'Speichern' }).click();
	await expect(page.getByText('Die Mitteilung ist geändert.')).toBeVisible();
	// Auf der Seite steht immer nur die Rückmeldung der letzten Aktion.
	await expect(page.getByText('Veröffentlicht, ohne Versand.')).toHaveCount(0);
	await expect(zeile).toContainText(`Grillfest ${kennung}`);

	await waehleAktion(page, zeile, 'Anheften');
	await page
		.getByRole('dialog', { name: 'Mitteilung oben anheften?' })
		.getByRole('button', { name: 'Anheften' })
		.click();
	await expect(page.getByText('Die Mitteilung steht jetzt oben.')).toBeVisible();
	await expect(zeile).toContainText('angeheftet');
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await nimmBildAuf(page, info.project.name, 'mitteilung-verlauf-pflege');

	// Mitglieder sehen sie oben, mit dem neuen Titel und als geändert.
	await page.goto('/');
	const kachel = page.getByRole('link', { name: new RegExp(`Grillfest ${kennung}`) });
	await expect(kachel).toContainText('angeheftet');
	await kachel.click();
	await expect(page.getByRole('heading', { level: 1, name: `Grillfest ${kennung}` })).toBeVisible();
	await expect(page.getByText(/geändert am/)).toBeVisible();

	await page.goto('/verwaltung/mitteilungen');
	await waehleAktion(page, zeile, 'Löschen');
	const loeschen = page.getByRole('dialog', { name: 'Mitteilung löschen?' });
	await expect(loeschen).toContainText('Zurückholen lässt sie sich nicht.');
	await loeschen.getByRole('button', { name: 'Löschen' }).click();
	await expect(page.getByText('Die Mitteilung ist gelöscht.')).toBeVisible();
	await expect(zeile).toHaveCount(0);

	// Umgekehrt: Nach dem Veröffentlichen verschwindet die Rückmeldung zum Verlauf.
	await page.getByRole('button', { name: 'Neue Mitteilung' }).click();
	await neu(page).getByLabel('Titel').fill(`Nachtrag ${kennung}`);
	await neu(page).getByLabel('Text').fill('Der Salat ist organisiert.');
	await neu(page).getByRole('button', { name: 'Veröffentlichen', exact: true }).click();
	await page
		.getByRole('dialog', { name: 'Jetzt veröffentlichen?' })
		.getByRole('button', { name: 'Veröffentlichen' })
		.click();
	await expect(page.getByText('Veröffentlicht, ohne Versand.')).toBeVisible();
	await expect(page.getByText('Die Mitteilung ist gelöscht.')).toHaveCount(0);
	const nachtrag = zeilen.filter({ hasText: `Nachtrag ${kennung}` });
	await waehleAktion(page, nachtrag, 'Löschen');
	await page
		.getByRole('dialog', { name: 'Mitteilung löschen?' })
		.getByRole('button', { name: 'Löschen' })
		.click();
	await expect(nachtrag).toHaveCount(0);
	expect(fehler).toEqual([]);
});

test('FR-42: Vorlage am Anlass nennt nach «Angaben speichern» den neuen Anmeldeschluss', async ({
	page
}) => {
	test.setTimeout(90_000);
	const fehler = sammleKonsolenfehler(page);
	const admin = await legeRollenkontoAn('Mona', ['admin', 'vorstand']);
	const titel = `GV ${randomUUID().slice(0, 8)}`;
	const anlassId = await legeOffenenAnlassAn(admin.mitgliedId, titel);
	await oeffneVerwaltungDirekt(page, admin, `/verwaltung/anlaesse/${anlassId}`, titel);

	// Den Anmeldeschluss vom 17. auf den 18. Mai verschieben; gesendet wird nichts.
	await page.getByLabel('Anmeldeschluss').fill('2099-05-18T23:59');
	await page.getByRole('button', { name: 'Angaben speichern' }).click();
	await expect(page.getByText('Gespeichert', { exact: true })).toBeVisible();

	await page.getByRole('button', { name: 'Neue Mitteilung' }).click();
	await neu(page).getByRole('button', { name: 'Erinnerung', exact: true }).click();
	await expect(neu(page).getByLabel('Text')).toHaveValue(/bis \S+ 18\. Mai/);
	expect(fehler).toEqual([]);
});
