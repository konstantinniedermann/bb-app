// Schnittstellen der Verwaltung zu Mitteilungen (FR-42 bis FR-45, BB-FR-10, BB-FR-12): Verlauf,
// Vorschau und Versand, zu einem Anlass oder an den Verein; Rechte über `liest` und `schreibt`. Nur Routen unter `src/routes/api/admin/` nutzen diese Datei
// (Bauregel, Schutz am Pfad); die Schnittstellen der Mitglieder stehen in `schnittstellen.ts`.
import {
	ANLASS_AUSWAHLEN,
	VEREIN_AUSWAHLEN,
	type AnlassAuswahl
} from '../../mitteilung/auswahl.ts';
import { FELD_MELDUNG, vorlagenAnlass } from '../../mitteilung/vorlagen.ts';
import type { Bereich } from '../../verwaltung/bereiche.ts';
import { liest, schreibt, type AdminEreignis } from '../admin/rechte.ts';
import { antwort, eingabeFehler, jetzt, nichtGefunden } from '../http.ts';
import { parseId } from '../parse-id.ts';
import {
	WEGE_ANLASS,
	WEGE_VEREIN,
	pruefeInhalt,
	pruefeMitteilung,
	type MitteilungFeld,
	type MitteilungWerte
} from './angaben.ts';
import { anlassEmpfaenger, vereinEmpfaenger, type Empfaenger } from './empfaenger.ts';
import { aendereMitteilung, hefteAn, loescheMitteilung, type Pflege } from './pflege.ts';
import {
	ladeAnlassKopf,
	ladeVerlauf,
	legeMitteilungAn,
	setzeZahlen,
	type Bezug
} from './verlauf.ts';
import type { MitteilungAdminDienste } from './typen.ts';
import { versende, vorschau, type Zahlen } from './versand.ts';

type AdminHandler = (d: MitteilungAdminDienste, e: AdminEreignis) => Promise<Response>;

/** Worauf sich die Anfrage bezieht, nach der Prüfung der Rechte aufgelöst. */
type Ziel =
	| { art: 'verein' }
	| { art: 'anlass'; anlass: NonNullable<Awaited<ReturnType<typeof ladeAnlassKopf>>> };

/**
 * Mitteilungen sendet nur der Vorstand (Bereich `mitteilungen`). Den Verlauf eines Anlasses liest
 * auch die Administration, der die ruhende Seite der Anlässe gehört (Bereich `mitglieder`), bis
 * Etappe 5 die Anlässe neu ordnet.
 */
const bereichLesen = (art: Ziel['art']): Bereich =>
	art === 'verein' ? 'mitteilungen' : 'mitglieder';
const bereichSenden: Bereich = 'mitteilungen';

const bezug = (z: Ziel): Bezug =>
	z.art === 'anlass' ? { art: 'anlass', anlassId: z.anlass.id } : { art: 'verein' };

/** Unbekannter oder ungültiger Anlass → 404; beim Verein gibt es immer ein Ziel. */
async function mitZiel(
	d: MitteilungAdminDienste,
	e: AdminEreignis,
	art: Ziel['art'],
	fn: (z: Ziel) => Promise<Response>
): Promise<Response> {
	if (art === 'verein') return fn({ art });
	const id = parseId(e.params.id);
	if (id === null) return nichtGefunden();
	const a = await ladeAnlassKopf(d.db, id);
	return a ? fn({ art, anlass: a }) : nichtGefunden();
}

/** Vorlagen je Ziel; beim Verein keine. */
const vorlagen = (z: Ziel) => (z.art === 'anlass' ? vorlagenAnlass(z.anlass) : []);

function verlauf(art: Ziel['art']): AdminHandler {
	return (d, e) =>
		liest(d, e, bereichLesen(art), () =>
			mitZiel(d, e, art, async (z) =>
				antwort(200, {
					vorlagen: vorlagen(z),
					verlauf: await ladeVerlauf(d.db, bezug(z))
				})
			)
		);
}

type Versand = {
	d: MitteilungAdminDienste;
	ziel: Ziel;
	werte: MitteilungWerte;
	empf: Empfaenger[];
	absenderId: number;
};

type Gepruefte = { ok: true; werte: MitteilungWerte } | { ok: false; felder: MitteilungFeld[] };

/** Prüft die Angaben gegen die Auswahlen des Ziels. */
function pruefe(ziel: Ziel, koerper: Record<string, unknown>): Gepruefte {
	const p =
		ziel.art === 'anlass'
			? pruefeMitteilung(koerper, ANLASS_AUSWAHLEN, WEGE_ANLASS)
			: pruefeMitteilung(koerper, VEREIN_AUSWAHLEN, WEGE_VEREIN);
	if (!p.ok) return { ok: false, felder: [...p.felder] };
	return { ok: true, werte: p.werte };
}

/** Sucht die Empfänger nach der geprüften Auswahl des Ziels; ohne Versand gibt es keine (BB-FR-12). */
async function empfaengerFuer(
	d: MitteilungAdminDienste,
	ziel: Ziel,
	werte: MitteilungWerte
): Promise<Empfaenger[]> {
	if (werte.weg === 'kein-versand') return [];
	// Die Auswahl ist gegen die Liste des Ziels geprüft.
	switch (ziel.art) {
		case 'anlass':
			return anlassEmpfaenger(d.db, ziel.anlass.id, werte.auswahl as AnlassAuswahl, jetzt(d));
		case 'verein':
			return vereinEmpfaenger(d.db);
	}
}

/** Prüft die Angaben (400 mit einem Satz je Feld) und sucht die Empfänger nach der Auswahl. */
function mitEmpfaengern(art: Ziel['art'], fn: (v: Versand) => Promise<Response>): AdminHandler {
	return (d, e) =>
		schreibt(d, e, bereichSenden, (urheber, koerper) =>
			mitZiel(d, e, art, async (ziel) => {
				const p = pruefe(ziel, koerper);
				if (!p.ok) {
					const felder = Object.fromEntries(p.felder.map((f) => [f, FELD_MELDUNG[f]]));
					return antwort(400, { fehler: 'eingabe', felder });
				}
				const empf = await empfaengerFuer(d, ziel, p.werte);
				return fn({ d, ziel, werte: p.werte, empf, absenderId: urheber.mitgliedId });
			})
		);
}

/** FR-43, FR-44: wer die Mitteilung wie bekäme; schickt nichts. */
function vorschauFuer(art: Ziel['art']): AdminHandler {
	return mitEmpfaengern(art, async ({ d, werte, empf }) => {
		const v = vorschau(empf, werte.weg, d.push !== null);
		return antwort(200, {
			anzahl: v.anzahl,
			push: v.push,
			mails: v.mails,
			nichtErreichbar: v.nichtErreichbar,
			namen: v.namen
		});
	});
}

/** Spec A4: Link auf den Anlass; beim Verein auf die Mitteilung selbst (BB-FR-11). */
function linkFuer(adresse: string, z: Ziel, id: number): string {
	const basis = adresse.replace(/\/+$/, '');
	if (z.art === 'anlass') return `${basis}/anlass/${z.anlass.id}`;
	return `${basis}/mitteilungen/${id}`;
}

const NICHTS: Zahlen = { push: 0, mails: 0, ersatzMails: 0, nichtErreichbar: 0 };

/**
 * FR-44, FR-45: legt die Mitteilung an, schickt sie und trägt die Zahlen nach. Ohne Versand
 * (BB-FR-12) bleibt es beim Anlegen.
 */
function sendenFuer(art: Ziel['art']): AdminHandler {
	return mitEmpfaengern(art, async ({ d, ziel, werte, empf, absenderId }) => {
		const id = await legeMitteilungAn(d.db, bezug(ziel), { ...werte, absenderId }, jetzt(d));
		if (werte.weg === 'kein-versand') return antwort(201, NICHTS);
		const z = await versende(
			{ push: d.push, mailer: d.mailer, db: d.db, adresse: d.adresse },
			empf,
			{
				titel: werte.titel,
				text: werte.text,
				link: linkFuer(d.adresse, ziel, id),
				weg: werte.weg
			}
		);
		await setzeZahlen(d.db, id, z);
		return antwort(201, z);
	});
}

/** Antwort einer Pflege: 200 ohne Inhalt, sonst 404. */
const nachPflege = (p: Pflege) => (p === 'ok' ? antwort(200, {}) : nichtGefunden());

/** Pflege einer Mitteilung an den Verein (Bereich `mitteilungen`); unbekannte Id → 404. */
function pflege(
	fn: (d: MitteilungAdminDienste, id: number, koerper: Record<string, unknown>) => Promise<Response>
): AdminHandler {
	return (d, e) =>
		schreibt(d, e, bereichSenden, (_urheber, koerper) => {
			const id = parseId(e.params.id);
			return id === null ? Promise.resolve(nichtGefunden()) : fn(d, id, koerper);
		});
}

/** BB-FR-10: Titel und Text ändern; verschickt nichts neu (BB-FR-12). */
export const postVereinAendern = pflege(async (d, id, koerper) => {
	const p = pruefeInhalt(koerper);
	if (!p.ok) {
		const felder = Object.fromEntries(p.felder.map((f) => [f, FELD_MELDUNG[f]]));
		return antwort(400, { fehler: 'eingabe', felder });
	}
	return nachPflege(await aendereMitteilung(d.db, id, p.werte, jetzt(d)));
});

/** BB-FR-10, BB-FR-11: anheften (`true`) oder ablösen (`false`). */
export const postVereinAnheften = pflege(async (d, id, koerper) => {
	if (typeof koerper.angeheftet !== 'boolean') return eingabeFehler();
	return nachPflege(await hefteAn(d.db, id, koerper.angeheftet));
});

/** BB-FR-10: endgültig löschen. */
export const postVereinLoeschen = pflege(async (d, id) =>
	nachPflege(await loescheMitteilung(d.db, id))
);

export const getVereinMitteilungen = verlauf('verein');
export const postVereinVorschau = vorschauFuer('verein');
export const postVereinSenden = sendenFuer('verein');
export const getAnlassMitteilungen = verlauf('anlass');
export const postAnlassVorschau = vorschauFuer('anlass');
export const postAnlassSenden = sendenFuer('anlass');

export const MITTEILUNG_ADMIN_SCHNITTSTELLEN = {
	getVereinMitteilungen,
	postVereinVorschau,
	postVereinSenden,
	getAnlassMitteilungen,
	postAnlassVorschau,
	postAnlassSenden,
	postVereinAendern,
	postVereinAnheften,
	postVereinLoeschen
} satisfies Record<string, AdminHandler>;
