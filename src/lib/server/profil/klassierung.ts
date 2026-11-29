// Klassierung im Profil ändern (FR-37).
import { eq } from 'drizzle-orm';
import { istKlassierung } from '../../profil/klassierung.ts';
import { schreibeVerlauf } from '../admin/verlauf.ts';
import type { Db } from '../db/index.ts';
import { mitglied } from '../db/schema.ts';

/** FR-37: Klassierung im Profil ändern; der gleiche Wert ist `ok` ohne Verlauf. */
export async function setzeKlassierung(
	db: Db,
	mitgliedId: number,
	wert: unknown,
	jetzt: Date
): Promise<'ok' | 'eingabe' | 'nicht-gefunden'> {
	if (!istKlassierung(wert)) return 'eingabe';
	return db.transaction(async (tx) => {
		const [z] = await tx
			.select({ klassierung: mitglied.klassierung, status: mitglied.status })
			.from(mitglied)
			.where(eq(mitglied.id, mitgliedId))
			.for('update');
		// Von einem gelöschten Mitglied bleibt nur der Name (FR-04).
		if (!z || z.status === 'geloescht') return 'nicht-gefunden';
		if (z.klassierung === wert) return 'ok';
		await tx.update(mitglied).set({ klassierung: wert }).where(eq(mitglied.id, mitgliedId));
		await schreibeVerlauf(
			tx,
			mitgliedId,
			{ art: 'mitglied', mitgliedId },
			[{ aktion: 'feld-geaendert', detail: 'klassierung' }],
			jetzt
		);
		return 'ok';
	});
}
