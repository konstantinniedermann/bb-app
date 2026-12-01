// Mitteilungen an den Verein pflegen (BB-FR-10): ändern, anheften, löschen. Nichts davon verschickt
// etwas neu (BB-FR-12). Mitteilungen zu Anlässen ruhen bis Etappe 5 und gelten hier als unbekannt.
import { and, eq } from 'drizzle-orm';
import type { Db } from '../db/index.ts';
import { mitteilung } from '../db/schema.ts';
import type { Inhalt } from './angaben.ts';

export type Pflege = 'ok' | 'nicht-gefunden';

const vereinsMitteilung = (id: number) =>
	and(eq(mitteilung.id, id), eq(mitteilung.bezug, 'verein'));

const ergebnis = (zeilen: unknown[]): Pflege => (zeilen.length > 0 ? 'ok' : 'nicht-gefunden');

/** Neue Titel und Text; `geaendertAm` zeigt den Mitgliedern, dass sie geändert ist. */
export async function aendereMitteilung(
	db: Db,
	id: number,
	werte: Inhalt,
	jetzt: Date
): Promise<Pflege> {
	const zeilen = await db
		.update(mitteilung)
		.set({ titel: werte.titel, text: werte.text, geaendertAm: jetzt })
		.where(vereinsMitteilung(id))
		.returning({ id: mitteilung.id });
	return ergebnis(zeilen);
}

/** Anheften ist keine inhaltliche Änderung: `geaendertAm` bleibt. */
export async function hefteAn(db: Db, id: number, angeheftet: boolean): Promise<Pflege> {
	const zeilen = await db
		.update(mitteilung)
		.set({ angeheftet })
		.where(vereinsMitteilung(id))
		.returning({ id: mitteilung.id });
	return ergebnis(zeilen);
}

/** Endgültig, mit den Zahlen des Versands. */
export async function loescheMitteilung(db: Db, id: number): Promise<Pflege> {
	const zeilen = await db
		.delete(mitteilung)
		.where(vereinsMitteilung(id))
		.returning({ id: mitteilung.id });
	return ergebnis(zeilen);
}
