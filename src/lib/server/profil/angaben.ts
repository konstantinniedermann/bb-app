import { eq } from 'drizzle-orm';
import type { Feld } from '../admin/angaben.ts';
import { schreibeVerlauf } from '../admin/verlauf.ts';
import type { Db, DbOderTx } from '../db/index.ts';
import { mitglied } from '../db/schema.ts';
import { pruefeRufname } from '../../name.ts';

// Das Profil zeigt nur, was Badibeach führt (#11): E-Mail, Name, Mitgliedernummer und Rufname.
// Selbst ändert das Mitglied nur Rufname und E-Mail (E-Mail-Wechsel mit zwei Codes).

// Annahme K-19.2 (tco-app): Diese Felder führt der Verein zusätzlich in Fairgate; ändert sich eines,
// steht das Mitglied auf der Liste «Für Fairgate». Bis #12 nutzt sie nur noch der E-Mail-Wechsel.
export const FAIRGATE_FELDER: readonly Feld[] = ['email', 'telefon', 'strasse', 'plz', 'ort'];

/** Die Angaben des Profils; alles Weitere am Mitglied zeigt das Profil nicht. */
export type ProfilAngaben = {
	email: string;
	vorname: string;
	nachname: string;
	mitgliedernummer: string | null;
};

/** Angaben und Rufname des Mitglieds fürs Profil; `null`, wenn es das Mitglied nicht gibt. */
export async function ladeProfilAngaben(
	db: DbOderTx,
	mitgliedId: number
): Promise<{ angaben: ProfilAngaben; rufname: string | null } | null> {
	const [z] = await db
		.select({
			email: mitglied.email,
			vorname: mitglied.vorname,
			nachname: mitglied.nachname,
			mitgliedernummer: mitglied.mitgliedernummer,
			rufname: mitglied.rufname
		})
		.from(mitglied)
		.where(eq(mitglied.id, mitgliedId));
	if (!z) return null;
	const { rufname, email, ...rest } = z;
	return { angaben: { ...rest, email: email ?? '' }, rufname };
}

/**
 * Rufname setzen, ändern oder löschen (leer ist `null`); nur das Mitglied selbst, über das Profil.
 * Der gleiche Wert ist `ok` ohne Verlauf. Der Rufname gehört nicht zu den Fairgate-Feldern.
 */
export async function setzeRufname(
	db: Db,
	mitgliedId: number,
	roh: unknown,
	jetzt: Date
): Promise<
	{ ergebnis: 'ok' } | { ergebnis: 'eingabe'; fehler: string } | { ergebnis: 'nicht-gefunden' }
> {
	const pruefung = pruefeRufname(roh);
	if (!pruefung.ok) return { ergebnis: 'eingabe', fehler: pruefung.fehler };
	const rufname = pruefung.rufname;
	return db.transaction(async (tx) => {
		const [z] = await tx
			.select({ rufname: mitglied.rufname, status: mitglied.status })
			.from(mitglied)
			.where(eq(mitglied.id, mitgliedId))
			.for('update');
		// Von einem gelöschten Mitglied bleibt nur der Name (FR-04).
		if (!z || z.status === 'geloescht') return { ergebnis: 'nicht-gefunden' as const };
		if (z.rufname === rufname) return { ergebnis: 'ok' as const };
		await tx.update(mitglied).set({ rufname }).where(eq(mitglied.id, mitgliedId));
		await schreibeVerlauf(
			tx,
			mitgliedId,
			{ art: 'mitglied', mitgliedId },
			[{ aktion: 'feld-geaendert', detail: 'rufname' }],
			jetzt
		);
		return { ergebnis: 'ok' as const };
	});
}
