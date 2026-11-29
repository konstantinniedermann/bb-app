import { eq } from 'drizzle-orm';
import { mitglied } from '../db/schema.ts';
import {
	aenderndMitKoerper,
	antwort,
	eingabeFehler,
	jetzt,
	mitSitzung,
	nichtGefunden,
	type Ereignis
} from '../http.ts';
import { ladeProfilAngaben, setzeRufname } from './angaben.ts';
import type { ProfilDienste } from './typen.ts';

// Nur die Sitzung zählt: Jedes angemeldete Mitglied bearbeitet ausschliesslich das eigene Konto
// (mitSitzung, aenderndMitKoerper aus http.ts).

export function getProfil(d: ProfilDienste, e: Ereignis): Promise<Response> {
	return mitSitzung(e, async (konto) => {
		const profil = await ladeProfilAngaben(d.db, konto.mitgliedId);
		return profil ? antwort(200, profil) : nichtGefunden();
	});
}

export function postRufname(d: ProfilDienste, e: Ereignis): Promise<Response> {
	return aenderndMitKoerper(e, async (konto, koerper) => {
		const r = await setzeRufname(d.db, konto.mitgliedId, koerper.rufname, jetzt(d));
		switch (r.ergebnis) {
			case 'ok': {
				// Die Antwort nennt den gespeicherten Wert, so zeigt die Seite den getrimmten Rufnamen.
				const [m] = await d.db
					.select({ rufname: mitglied.rufname })
					.from(mitglied)
					.where(eq(mitglied.id, konto.mitgliedId));
				return antwort(200, { rufname: m?.rufname ?? null });
			}
			case 'eingabe':
				return antwort(400, { fehler: 'eingabe', felder: { rufname: r.fehler } });
			case 'nicht-gefunden':
				return nichtGefunden();
		}
	});
}

export function postEmail(d: ProfilDienste, e: Ereignis): Promise<Response> {
	return aenderndMitKoerper(e, async (konto, koerper) => {
		// SI-04: Nicht auf `arbeit` warten; die Antwortzeit verriete sonst, ob die Adresse vergeben ist.
		const { annahme } = await d.wechsel.starte(konto, koerper.email, e.getClientAddress());
		switch (annahme) {
			case 'ok':
				return antwort(202, {});
			case 'zu-viele':
				return antwort(429, { fehler: 'zu-viele' });
			case 'gleich':
				return antwort(400, { fehler: 'gleich' });
			default:
				return eingabeFehler();
		}
	});
}

export function postEmailBestaetigen(d: ProfilDienste, e: Ereignis): Promise<Response> {
	return aenderndMitKoerper(e, async (konto, koerper) => {
		const r = await d.wechsel.bestaetige(konto, koerper.codeAlt, koerper.codeNeu);
		return r === 'ok' ? antwort(200, {}) : antwort(400, { fehler: 'falsch' });
	});
}

// Alle Schnittstellen des eigenen Profils; die Grundprüfung
// (`src/lib/server/grundpruefung.db.test.ts`) läuft über jeden Eintrag.
export const PROFIL_SCHNITTSTELLEN = {
	getProfil,
	postRufname,
	postEmail,
	postEmailBestaetigen
} satisfies Record<string, (d: ProfilDienste, e: Ereignis) => Promise<Response>>;
