// Mitteilungen in der Verwaltung (FR-42 bis FR-45): Anfragen an `/api/admin/…/mitteilungen` und
// die Texte, mit denen Formular, Vorschau und Verlauf Auswahl, Weg und Zahlen in Worten zeigen.
import type { Namensteile } from '../name.ts';
import type { AnlassAuswahl, VereinAuswahl } from '../mitteilung/auswahl.ts';
import type { Vorlage } from '../mitteilung/vorlagen.ts';
import type { Weg } from '../server/db/schema.ts';
import type { MitteilungFeld } from '../server/mitteilung/angaben.ts';
import type { Bezug, VerlaufEintrag } from '../server/mitteilung/verlauf.ts';
import type { Zahlen } from '../server/mitteilung/versand.ts';
import type { Holen, Json } from '../abruf.ts';
import { lese, schicke } from './api.ts';
import { ROLLEN_NAME } from './rollen-namen.ts';

export type { Bezug, MitteilungFeld, Vorlage, Weg, Zahlen };
export type MitteilungWerte = {
	titel: string;
	text: string;
	auswahl: string;
	weg: Weg;
};
export type MitteilungVerlauf = Json<VerlaufEintrag>;
export type Mitteilungen = {
	vorlagen: Vorlage[];
	verlauf: MitteilungVerlauf[];
};
export type Vorschau = Omit<Zahlen, 'ersatzMails'> & { anzahl: number; namen: Namensteile[] };

const pfad = (b: Bezug) =>
	b.art === 'anlass' ? `/api/admin/anlaesse/${b.anlassId}/mitteilungen` : '/api/admin/mitteilungen';

/** Der Körper der Anfrage. */
const koerper = (w: MitteilungWerte) => ({
	titel: w.titel,
	text: w.text,
	auswahl: w.auswahl,
	weg: w.weg
});

/** FR-43: Eine Vorschau gilt nur für genau die Werte, mit denen sie geholt wurde. */
export const gleicheWerte = (a: MitteilungWerte | null, b: MitteilungWerte) =>
	a !== null &&
	a.titel === b.titel &&
	a.text === b.text &&
	a.auswahl === b.auswahl &&
	a.weg === b.weg;

export const ladeMitteilungen = (b: Bezug, holen: Holen = fetch) =>
	lese<Mitteilungen>(pfad(b), holen);

/** FR-43: wer die Mitteilung bekäme; schickt und speichert nichts. */
export const zeigeVorschau = (b: Bezug, werte: MitteilungWerte, holen: Holen = fetch) =>
	schicke<Vorschau>(`${pfad(b)}/vorschau`, koerper(werte), holen);

/** BB-FR-10: Titel und Text einer Mitteilung an den Verein ändern; verschickt nichts neu. */
export const aendereMitteilung = (
	id: number,
	inhalt: { titel: string; text: string },
	holen: Holen = fetch
) => schicke<object>(`/api/admin/mitteilungen/${id}`, inhalt, holen);

/** BB-FR-10, BB-FR-11: oben anheften (`true`) oder ablösen. */
export const hefteMitteilungAn = (id: number, angeheftet: boolean, holen: Holen = fetch) =>
	schicke<object>(`/api/admin/mitteilungen/${id}/anheften`, { angeheftet }, holen);

/** BB-FR-10: endgültig löschen. */
export const loescheMitteilung = (id: number, holen: Holen = fetch) =>
	schicke<object>(`/api/admin/mitteilungen/${id}/loeschen`, {}, holen);

/** FR-42: schickt die Mitteilung; die Antwort kommt erst, wenn alle Pushes und Mails durch sind. */
export const sendeMitteilung = (b: Bezug, werte: MitteilungWerte, holen: Holen = fetch) =>
	schicke<Zahlen>(`${pfad(b)}/senden`, koerper(werte), holen);

export const AUSWAHL_NAMEN: Record<AnlassAuswahl, string> = {
	alle: 'Alle aktiven Mitglieder',
	'keine-antwort': 'Noch keine Antwort',
	kommt: 'Kommen',
	'kommt-nicht': 'Kommen nicht',
	'zu-pruefen': 'Antwort zu prüfen (Termin geändert)'
};

/** Empfänger einer Mitteilung an den Verein (BB-FR-12): nur alle aktiven Mitglieder. */
export const VEREIN_NAMEN: Record<VereinAuswahl, string> = { alle: AUSWAHL_NAMEN.alle };

/** Ältere Einträge an eine Rolle (MyTCO, Spec B13) nennt der Verlauf weiter mit ihrem Namen. */
const FRUEHERE_NAMEN: Record<string, string> = {
	'rolle-admin': `Alle mit Rolle ${ROLLEN_NAME.admin}`,
	'rolle-vorstand': `Alle mit Rolle ${ROLLEN_NAME.vorstand}`
};

const NAMEN: Record<string, string> = { ...AUSWAHL_NAMEN, ...FRUEHERE_NAMEN, ...VEREIN_NAMEN };

/** Empfänger in Worten (Spec A7); eine unbekannte Auswahl bleibt, wie sie ist. */
export function auswahlText(auswahl: string): string {
	return Object.hasOwn(NAMEN, auswahl) ? NAMEN[auswahl] : auswahl;
}

export const WEG_NAMEN: Record<Weg, string> = {
	'kein-versand': 'Kein Versand, nur in der App',
	push: 'Nur Push',
	'push-sonst-mail': 'Push, sonst E-Mail',
	'push-und-mail': 'Push und E-Mail an alle'
};
export const WEGE: Weg[] = ['push', 'push-sonst-mail', 'push-und-mail'];

/** BB-FR-12: An den Verein auch ohne Versand (wie `WEGE_VEREIN` im Server), zum Anlass wie MyTCO. */
export const wegeFuer = (b: Bezug): Weg[] =>
	b.art === 'verein' ? ['kein-versand', ...WEGE] : WEGE;

export const VORLAGE_NAMEN: Record<Vorlage['art'], string> = {
	erinnerung: 'Erinnerung',
	aenderung: 'Änderung',
	neu: 'Neuer Anlass'
};

const mitglieder = (n: number) => `${n} ${n === 1 ? 'Mitglied' : 'Mitglieder'}`;

/** Spec Ziel 11: «37 Mitglieder: 12 per Push, 25 per E-Mail», darunter «nicht erreichbar: 2». */
export function vorschauZeilen(v: Omit<Vorschau, 'namen'>, weg: Weg): string[] {
	let zeile: string;
	if (weg === 'push-und-mail') {
		// Erreicht wird, wer Push oder E-Mail bekommt; wer beides hat, zählt in `push` und `mails`.
		const beides = v.push + v.mails - (v.anzahl - v.nichtErreichbar);
		const teile = [`${beides} per Push und E-Mail`, `${v.mails - beides} nur per E-Mail`];
		if (v.push > beides) teile.push(`${v.push - beides} nur per Push`);
		zeile = `${mitglieder(v.anzahl)}: ${teile.join(', ')}`;
	} else {
		zeile = `${mitglieder(v.anzahl)}: ${v.push} per Push, ${v.mails} per E-Mail`;
	}
	return v.nichtErreichbar > 0 ? [zeile, `nicht erreichbar: ${v.nichtErreichbar}`] : [zeile];
}

export const rueckfrageText = (anzahl: number) => `Jetzt an ${mitglieder(anzahl)} senden?`;

/** Spec A7: Empfänger in der Rückfrage, aus den Werten, die hinausgehen: «An: Noch keine Antwort». */
export function empfaengerText(werte: Pick<MitteilungWerte, 'auswahl'>): string {
	return `An: ${auswahlText(werte.auswahl)}`;
}

/** Zahlen nach dem Senden und im Verlauf (Spec Ziel 12, 15). */
export function zahlenText(z: Zahlen): string {
	const teile = [`${z.push} per Push`, `${z.mails} per E-Mail`];
	if (z.ersatzMails > 0) teile.push(`${z.ersatzMails} ersatzweise per E-Mail`);
	if (z.nichtErreichbar > 0) teile.push(`nicht erreichbar: ${z.nichtErreichbar}`);
	return teile.join(', ');
}
