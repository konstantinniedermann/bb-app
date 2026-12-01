// Übersicht der Mitteilungen für die Mitglieder (BB-FR-11, neu gegenüber MyTCO): angeheftete
// zuerst, danach die neueste zuerst. Nur Mitteilungen an alle im Verein: Mitteilungen zu Anlässen
// ruhen bis Etappe 5, ältere an eine Rolle (MyTCO) gingen nicht an alle. Ohne Zahlen, Weg und
// Auswahl; vom Absender nur der Name (BB-RR-04).
// Annahme BB-K-05.4: Passivmitglieder lesen die Übersicht wie alle Mitglieder. Wie lange ältere
// Mitteilungen in der Übersicht bleiben, hängt an BB-K-19.5.
import { and, desc, eq } from 'drizzle-orm';
import type { Namensteile } from '../../name.ts';
import type { Db } from '../db/index.ts';
import { mitglied, mitteilung } from '../db/schema.ts';
import { namensSpalten } from '../namen.ts';

export type UebersichtEintrag = {
	id: number;
	titel: string;
	text: string;
	gesendetAm: Date;
	geaendertAm: Date | null;
	angeheftet: boolean;
	/** `null`, wenn es den Absender nicht mehr gibt. */
	absender: Namensteile | null;
};

const fuerAlle = and(eq(mitteilung.bezug, 'verein'), eq(mitteilung.auswahl, 'alle'));

function abfrage(db: Db) {
	return db
		.select({
			id: mitteilung.id,
			titel: mitteilung.titel,
			text: mitteilung.text,
			gesendetAm: mitteilung.gesendetAm,
			geaendertAm: mitteilung.geaendertAm,
			angeheftet: mitteilung.angeheftet,
			// Links verknüpft: ohne Mitglied sind die Namensspalten `null`.
			...namensSpalten
		})
		.from(mitteilung)
		.leftJoin(mitglied, eq(mitglied.id, mitteilung.absenderId));
}

type Zeile = Awaited<ReturnType<ReturnType<typeof abfrage>['where']>>[number];

const eintrag = ({ rufname, vorname, nachname, ...rest }: Zeile): UebersichtEintrag => ({
	...rest,
	absender: vorname === null || nachname === null ? null : { rufname, vorname, nachname }
});

export async function ladeUebersicht(db: Db): Promise<UebersichtEintrag[]> {
	const zeilen = await abfrage(db)
		.where(fuerAlle)
		.orderBy(desc(mitteilung.angeheftet), desc(mitteilung.gesendetAm), desc(mitteilung.id));
	return zeilen.map(eintrag);
}

/** Eine Mitteilung der Übersicht; `null`, wenn es sie (dort) nicht gibt. */
export async function ladeEinzelne(db: Db, id: number): Promise<UebersichtEintrag | null> {
	const [z] = await abfrage(db).where(and(fuerAlle, eq(mitteilung.id, id)));
	return z ? eintrag(z) : null;
}
