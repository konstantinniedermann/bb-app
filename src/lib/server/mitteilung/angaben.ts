// Angaben einer Mitteilung prüfen, ohne Datenbank (FR-42 bis FR-44, BB-FR-10, BB-FR-12).
import { MAX_TEXT, MAX_TITEL } from '../../mitteilung/vorlagen.ts';
import type { Weg } from '../db/schema.ts';

export type MitteilungFeld = 'titel' | 'text' | 'auswahl' | 'weg';
export type MitteilungWerte = { titel: string; text: string; auswahl: string; weg: Weg };
export type InhaltFeld = 'titel' | 'text';
export type Inhalt = { titel: string; text: string };

/** BB-FR-12: An den Verein auch ohne Versand; zu Anlässen (ruhen bis Etappe 5) wie MyTCO. */
export const WEGE_VEREIN: readonly Weg[] = [
	'kein-versand',
	'push',
	'push-sonst-mail',
	'push-und-mail'
];
export const WEGE_ANLASS: readonly Weg[] = ['push', 'push-sonst-mail', 'push-und-mail'];

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const passt = (s: string, max: number) => s.length > 0 && s.length <= max;

const alsObjekt = (roh: unknown) =>
	typeof roh === 'object' && roh !== null ? (roh as Record<string, unknown>) : {};

/** Nur Titel und Text, getrimmt (BB-FR-10); so prüft auch das Ändern einer Mitteilung. */
export function pruefeInhalt(
	roh: unknown
): { ok: true; werte: Inhalt } | { ok: false; felder: InhaltFeld[] } {
	const r = alsObjekt(roh);
	const titel = text(r.titel);
	const inhalt = text(r.text);
	const felder: InhaltFeld[] = [];
	if (!passt(titel, MAX_TITEL)) felder.push('titel');
	if (!passt(inhalt, MAX_TEXT)) felder.push('text');
	if (felder.length > 0) return { ok: false, felder };
	return { ok: true, werte: { titel, text: inhalt } };
}

/**
 * `auswahlen`: die Empfänger-Auswahlen, die der Bezug kennt (z. B. `ANLASS_AUSWAHLEN`);
 * `wege`: die Wege des Bezugs (`WEGE_VEREIN` oder `WEGE_ANLASS`).
 */
export function pruefeMitteilung(
	roh: unknown,
	auswahlen: readonly string[],
	wege: readonly Weg[]
): { ok: true; werte: MitteilungWerte } | { ok: false; felder: MitteilungFeld[] } {
	const r = alsObjekt(roh);
	const inhalt = pruefeInhalt(r);
	const { auswahl, weg } = r;
	const felder: MitteilungFeld[] = inhalt.ok ? [] : [...inhalt.felder];
	if (typeof auswahl !== 'string' || !auswahlen.includes(auswahl)) felder.push('auswahl');
	if (!wege.includes(weg as Weg)) felder.push('weg');
	if (!inhalt.ok || felder.length > 0) return { ok: false, felder };
	return { ok: true, werte: { ...inhalt.werte, auswahl: auswahl as string, weg: weg as Weg } };
}
