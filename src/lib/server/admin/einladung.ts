// BB-FR-15: Einladung zur App. Die Administration wählt aktive Mitglieder; jedes bekommt eine Mail
// mit dem Link zur App (ohne Code), danach meldet es sich wie immer per Code an. Gespeichert wird
// nur `konto.eingeladen_am`; kein Eintrag im Änderungsverlauf (am Mitglied ändert sich nichts).
import { and, asc, eq, inArray } from 'drizzle-orm';
import type { Db } from '../db/index.ts';
import { konto, mitglied } from '../db/schema.ts';
import type { Mailer } from '../login/dienst.ts';
import { baueEinladungsMail } from '../login/mail.ts';
import { gueltigeSitzungen } from './mitglieder.ts';

export type Einladungsstand = 'offen' | 'eingeladen' | 'angemeldet';

export type Einladungszeile = {
	id: number;
	mitgliedernummer: string | null;
	name: string;
	stand: Einladungsstand;
	eingeladenAm: Date | null;
};

export type EinladungAbh = { db: Db; mailer: Mailer; adresse: string; kontakt: string };

// Wer eingeladen werden kann: aktiv und nicht gesperrt (ein gesperrtes Konto bekommt keinen Code).
// Annahme BB-K-05.4: Passivmitglieder sind eingeschlossen; die Mitgliedsart kommt mit #10.
const einladbar = and(eq(mitglied.status, 'aktiv'), eq(konto.gesperrt, false));

export async function listeEinladungen(db: Db, jetzt: Date): Promise<Einladungszeile[]> {
	const zeilen = await db
		.select({
			id: mitglied.id,
			mitgliedernummer: mitglied.mitgliedernummer,
			vorname: mitglied.vorname,
			nachname: mitglied.nachname,
			kontoId: konto.id,
			eingeladenAm: konto.eingeladenAm
		})
		.from(mitglied)
		.innerJoin(konto, eq(konto.mitgliedId, mitglied.id))
		.where(einladbar)
		.orderBy(asc(mitglied.nachname), asc(mitglied.vorname), asc(mitglied.id));
	const sitzungen = await gueltigeSitzungen(
		db,
		zeilen.map((z) => z.kontoId),
		jetzt
	);
	return zeilen.map((z) => ({
		id: z.id,
		mitgliedernummer: z.mitgliedernummer,
		name: `${z.nachname}, ${z.vorname}`,
		stand:
			(sitzungen.get(z.kontoId)?.length ?? 0) > 0
				? 'angemeldet'
				: z.eingeladenAm
					? 'eingeladen'
					: 'offen',
		eingeladenAm: z.eingeladenAm
	}));
}

/** Nacheinander, damit ein langsamer Mailserver nicht viele Verbindungen zugleich öffnet. */
export async function ladeEin(
	abh: EinladungAbh,
	ids: number[],
	jetzt: Date
): Promise<{ gesendet: number; nichtGesendet: number }> {
	const gewaehlt = [...new Set(ids)];
	const empfaenger = gewaehlt.length
		? await abh.db
				.select({
					id: mitglied.id,
					kontoId: konto.id,
					vorname: mitglied.vorname,
					rufname: mitglied.rufname,
					email: mitglied.email
				})
				.from(mitglied)
				.innerJoin(konto, eq(konto.mitgliedId, mitglied.id))
				.where(and(einladbar, inArray(mitglied.id, gewaehlt)))
		: [];
	let gesendet = 0;
	for (const e of empfaenger) {
		if (!e.email) continue;
		try {
			await abh.mailer({
				an: e.email,
				...baueEinladungsMail({
					gruss: e.rufname || e.vorname,
					adresse: abh.adresse,
					kontakt: abh.kontakt
				})
			});
		} catch {
			// Feste Zeile: Die Meldung des Mailservers kann die Adresse enthalten.
			console.error('Einladung nicht versandt');
			continue;
		}
		await abh.db.update(konto).set({ eingeladenAm: jetzt }).where(eq(konto.id, e.kontoId));
		gesendet++;
	}
	return { gesendet, nichtGesendet: gewaehlt.length - gesendet };
}
