// Schnittstellen der Verwaltung zu Mitteilungen (FR-42 bis FR-45): Verlauf, Vorschau und Versand,
// zu einem Anlass oder an den Verein (Bereich `mitglieder`); Rechte über `liest` und `schreibt`. Nur Routen unter `src/routes/api/admin/` nutzen diese Datei
// (Bauregel, Schutz am Pfad); die Schnittstellen der Mitglieder stehen in `schnittstellen.ts`.
import {
	ANLASS_AUSWAHLEN,
	VEREIN_AUSWAHLEN,
	type AnlassAuswahl,
	type VereinAuswahl
} from '../../mitteilung/auswahl.ts';
import { FELD_MELDUNG, vorlagenAnlass } from '../../mitteilung/vorlagen.ts';
import type { Bereich } from '../../verwaltung/bereiche.ts';
import { liest, schreibt, type AdminEreignis } from '../admin/rechte.ts';
import { antwort, jetzt, nichtGefunden } from '../http.ts';
import { parseId } from '../parse-id.ts';
import {
	WEGE_ANLASS,
	pruefeMitteilung,
	type MitteilungFeld,
	type MitteilungWerte
} from './angaben.ts';
import { anlassEmpfaenger, vereinEmpfaenger, type Empfaenger } from './empfaenger.ts';
import { ladeAnlassKopf, ladeVerlauf, speichereMitteilung, type Bezug } from './verlauf.ts';
import type { MitteilungAdminDienste } from './typen.ts';
import { versende, vorschau } from './versand.ts';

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
					verlauf: await ladeVerlauf(d.db, bezug(z), jetzt(d))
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
	const auswahlen = ziel.art === 'anlass' ? ANLASS_AUSWAHLEN : VEREIN_AUSWAHLEN;
	const p = pruefeMitteilung(koerper, auswahlen, WEGE_ANLASS);
	if (!p.ok) return { ok: false, felder: [...p.felder] };
	return { ok: true, werte: p.werte };
}

/** Sucht die Empfänger nach der geprüften Auswahl des Ziels. */
function empfaengerFuer(
	d: MitteilungAdminDienste,
	ziel: Ziel,
	werte: MitteilungWerte
): Promise<Empfaenger[]> {
	// Die Auswahl ist gegen die Liste des Ziels geprüft.
	switch (ziel.art) {
		case 'anlass':
			return anlassEmpfaenger(d.db, ziel.anlass.id, werte.auswahl as AnlassAuswahl, jetzt(d));
		case 'verein':
			return vereinEmpfaenger(d.db, werte.auswahl as VereinAuswahl);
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

/** Spec A4: Link auf den Anlass, sonst die Startseite. */
function linkFuer(adresse: string, z: Ziel): string {
	const basis = adresse.replace(/\/+$/, '');
	if (z.art === 'anlass') return `${basis}/anlass/${z.anlass.id}`;
	return `${basis}/`;
}

/** FR-44, FR-45: schickt die Mitteilung und schreibt die Zahlen in den Verlauf. */
function sendenFuer(art: Ziel['art']): AdminHandler {
	return mitEmpfaengern(art, async ({ d, ziel, werte, empf, absenderId }) => {
		const z = await versende(
			{ push: d.push, mailer: d.mailer, db: d.db, adresse: d.adresse },
			empf,
			{ titel: werte.titel, text: werte.text, link: linkFuer(d.adresse, ziel), weg: werte.weg }
		);
		await speichereMitteilung(
			d.db,
			bezug(ziel),
			{
				...z,
				absenderId,
				titel: werte.titel,
				text: werte.text,
				auswahl: werte.auswahl,
				weg: werte.weg
			},
			jetzt(d)
		);
		return antwort(201, z);
	});
}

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
	postAnlassSenden
} satisfies Record<string, AdminHandler>;
