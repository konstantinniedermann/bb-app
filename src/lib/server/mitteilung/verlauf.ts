// Verlauf der Mitteilungen (FR-42, FR-45): nur Zahlen, nie die Namen der Empfänger. Die Löschung
// nach einem Jahr (MyTCO FR-45) entfällt; die Aufbewahrung legt Etappe 2 fest (BB-FR-11),
// hängt an BB-K-19.5.
import { and, desc, eq } from 'drizzle-orm';
import type { Namensteile } from '../../name.ts';
import type { Db } from '../db/index.ts';
import { namensSpalten } from '../namen.ts';
import { anlass, mitglied, mitteilung, type Weg } from '../db/schema.ts';
import type { Zahlen } from './versand.ts';

/** Worauf sich eine Mitteilung bezieht: einen Anlass oder den ganzen Verein. */
export type Bezug = { art: 'anlass'; anlassId: number } | { art: 'verein' };

export type VerlaufEintrag = Zahlen & {
	id: number;
	gesendetAm: Date;
	/** Zuletzt geändert (BB-FR-10); `null`, solange unverändert. */
	geaendertAm: Date | null;
	angeheftet: boolean;
	/** Name des Absenders; `null`, wenn es das Mitglied nicht mehr gibt. */
	absender: Namensteile | null;
	titel: string;
	text: string;
	auswahl: string;
	weg: Weg;
};

const nachBezug = (b: Bezug) =>
	b.art === 'anlass'
		? and(eq(mitteilung.bezug, 'anlass'), eq(mitteilung.anlassId, b.anlassId))
		: eq(mitteilung.bezug, 'verein');

/** Was die Mitteilungen zu einem Anlass brauchen (Vorlagen, Link); `null`, wenn es ihn nicht gibt. */
export async function ladeAnlassKopf(
	db: Db,
	id: number
): Promise<{ id: number; titel: string; beginn: Date; anmeldeschluss: Date } | null> {
	const [a] = await db
		.select({
			id: anlass.id,
			titel: anlass.titel,
			beginn: anlass.beginn,
			anmeldeschluss: anlass.anmeldeschluss
		})
		.from(anlass)
		.where(eq(anlass.id, id));
	return a ?? null;
}

/** Neueste zuerst. */
export async function ladeVerlauf(db: Db, b: Bezug): Promise<VerlaufEintrag[]> {
	const zeilen = await db
		.select({
			id: mitteilung.id,
			gesendetAm: mitteilung.gesendetAm,
			geaendertAm: mitteilung.geaendertAm,
			angeheftet: mitteilung.angeheftet,
			// Links verknüpft: ohne Mitglied sind die Namensspalten `null`.
			...namensSpalten,
			titel: mitteilung.titel,
			text: mitteilung.text,
			auswahl: mitteilung.auswahl,
			weg: mitteilung.weg,
			push: mitteilung.push,
			mails: mitteilung.mails,
			ersatzMails: mitteilung.ersatzMails,
			nichtErreichbar: mitteilung.nichtErreichbar
		})
		.from(mitteilung)
		.leftJoin(mitglied, eq(mitglied.id, mitteilung.absenderId))
		.where(nachBezug(b))
		.orderBy(desc(mitteilung.gesendetAm), desc(mitteilung.id));
	return zeilen.map(({ rufname, vorname, nachname, ...rest }) => ({
		...rest,
		// Die Namensspalten sind nie leer: `null` heisst, das Mitglied ist gelöscht.
		absender: vorname === null || nachname === null ? null : { rufname, vorname, nachname }
	}));
}

/** Legt die Mitteilung vor dem Versand an, mit Zahlen 0; gibt ihre Id für den Link zurück. */
export async function legeMitteilungAn(
	db: Db,
	b: Bezug,
	e: { absenderId: number; titel: string; text: string; auswahl: string; weg: Weg },
	jetzt: Date
): Promise<number> {
	const [z] = await db
		.insert(mitteilung)
		.values({
			bezug: b.art,
			anlassId: b.art === 'anlass' ? b.anlassId : null,
			absenderId: e.absenderId,
			gesendetAm: jetzt,
			titel: e.titel,
			text: e.text,
			auswahl: e.auswahl,
			weg: e.weg
		})
		.returning({ id: mitteilung.id });
	return z.id;
}

/** Trägt die Zahlen des Versands nach (FR-45). */
export async function setzeZahlen(db: Db, id: number, z: Zahlen): Promise<void> {
	await db
		.update(mitteilung)
		.set({
			push: z.push,
			mails: z.mails,
			ersatzMails: z.ersatzMails,
			nichtErreichbar: z.nichtErreichbar
		})
		.where(eq(mitteilung.id, id));
}
