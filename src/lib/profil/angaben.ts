// Eigene Angaben im Profil (A-KONTO-01, BB-A-PROFIL-01): Anfragen an `/api/profil…` und die
// Meldungen dazu (UI-06). Läuft nur im Browser, darum aus src/lib/server nur Typen. Selbst ändert
// das Mitglied nur Rufname und E-Mail (#11).

import { rufeAb, woerterAus, type Holen, type Vertrag } from '../abruf.ts';
import { jsonPost } from '../json-post.ts';
import type { ProfilAngaben } from '../server/profil/angaben.ts';

export type { ProfilAngaben };

export type Ergebnis =
	'ok' | 'veraltet' | 'eingabe' | 'gleich' | 'zu-viele' | 'falsch' | 'stoerung';

export const MELDUNG_PROFIL = {
	gleich: 'Das ist schon deine Adresse.',
	emailUngueltig: 'Das ist keine gültige E-Mail-Adresse. Prüf die Schreibweise.',
	codesFalsch:
		'Mindestens ein Code stimmt nicht oder ist abgelaufen. Prüfe beide Mails oder fordere neue Codes an.',
	neueCodes: 'Neue Codes sind unterwegs.',
	emailFehlt: 'Tipp deine neue E-Mail-Adresse ein.',
	codesFehlen: 'Tipp beide Codes ein, je 6 Ziffern aus den zwei Mails.'
} as const;

/**
 * Prüfung im Browser, bevor etwas zum Server geht (UI-06: Meldung beim Feld statt Browser-Blase).
 * Nur «fehlt»; ob eine Adresse gültig ist oder ein Code stimmt, entscheidet der Server.
 */
export function emailEingabeFehler(email: string): string | null {
	return email.trim() === '' ? MELDUNG_PROFIL.emailFehlt : null;
}

export function codeEingabeFehler(codeAlt: string, codeNeu: string): string | null {
	return codeAlt.trim() === '' || codeNeu.trim() === '' ? MELDUNG_PROFIL.codesFehlen : null;
}

function istObjekt(x: unknown): x is Record<string, unknown> {
	return typeof x === 'object' && x !== null && !Array.isArray(x);
}

/**
 * Die Fehlerwörter, die das Profil kennt. Der Körper ist nachsichtig: unlesbar gilt als leer. 401 und
 * 404 kennt das Profil nicht, sie bleiben Störung.
 */
type Wort = Exclude<Ergebnis, 'ok' | 'stoerung'>;
const VERTRAG: Vertrag<Wort> = {
	woerter: woerterAus<Wort>({
		veraltet: true,
		eingabe: true,
		gleich: true,
		falsch: true,
		'zu-viele': true
	}),
	koerper: 'nachsichtig'
};

/** Nur Daten: Jede Antwort ausser einem Erfolg ist `null`. */
const NUR_DATEN: Vertrag<never> = { woerter: [], koerper: 'nachsichtig' };

async function schicke(
	pfad: string,
	inhalt: object,
	holen: Holen
): Promise<{ art: Ergebnis; koerper: Record<string, unknown> }> {
	const r = await rufeAb<unknown, Wort>(pfad, jsonPost(inhalt), holen, VERTRAG);
	if (r.art === 'ok') return { art: 'ok', koerper: istObjekt(r.daten) ? r.daten : {} };
	if (r.art === 'stoerung') return { art: 'stoerung', koerper: {} };
	return { art: r.art, koerper: r.koerper };
}

/** Der Körper eines Erfolgs (kein Objekt gilt als leer); `null` bei jeder anderen Antwort. */
async function lade(pfad: string, holen: Holen): Promise<Record<string, unknown> | null> {
	const r = await rufeAb<unknown, never>(pfad, { method: 'GET' }, holen, NUR_DATEN);
	if (r.art !== 'ok') return null;
	return istObjekt(r.daten) ? r.daten : {};
}

/** Angaben und Rufname des angemeldeten Mitglieds; `null` bei Störung oder ohne Sitzung. */
export async function ladeProfil(
	holen: Holen = fetch
): Promise<{ angaben: ProfilAngaben; rufname: string | null } | null> {
	const k = await lade('/api/profil', holen);
	if (k === null || !istObjekt(k.angaben)) return null;
	return {
		angaben: k.angaben as ProfilAngaben,
		rufname: typeof k.rufname === 'string' ? k.rufname : null
	};
}

/** Angaben des angemeldeten Mitglieds; `null` bei Störung oder ohne Sitzung. */
export async function ladeAngaben(holen: Holen = fetch): Promise<ProfilAngaben | null> {
	return (await ladeProfil(holen))?.angaben ?? null;
}

/** Kontakt des Vereins für Fragen (Annahme K-21); `null`, wenn er sich nicht laden lässt. */
export async function ladeKontakt(holen: Holen = fetch): Promise<string | null> {
	const k = await lade('/api/kontakt', holen);
	return typeof k?.kontakt === 'string' ? k.kontakt : null;
}

/** Schickt je einen Code an die bisherige und die neue Adresse. */
export async function starteWechsel(
	email: string,
	holen: Holen = fetch
): Promise<{ art: Ergebnis }> {
	return { art: (await schicke('/api/profil/email', { email }, holen)).art };
}

export async function bestaetigeWechsel(
	codeAlt: string,
	codeNeu: string,
	holen: Holen = fetch
): Promise<{ art: Ergebnis }> {
	return { art: (await schicke('/api/profil/email/bestaetigen', { codeAlt, codeNeu }, holen)).art };
}

/** Rufname im Profil setzen; leer löscht ihn. Bei `eingabe` steht die Meldung des Servers bereit. */
export async function speichereRufname(
	rufname: string,
	holen: Holen = fetch
): Promise<
	{ art: 'ok'; rufname: string | null } | { art: 'eingabe'; fehler: string } | { art: 'stoerung' }
> {
	const { art, koerper } = await schicke('/api/profil/rufname', { rufname }, holen);
	if (art === 'ok') {
		return { art, rufname: typeof koerper.rufname === 'string' ? koerper.rufname : null };
	}
	if (art === 'eingabe') {
		const felder = istObjekt(koerper.felder) ? koerper.felder : {};
		return {
			art,
			fehler: typeof felder.rufname === 'string' ? felder.rufname : 'Ungültig.'
		};
	}
	return { art: 'stoerung' };
}
