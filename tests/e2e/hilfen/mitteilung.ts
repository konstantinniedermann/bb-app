// Hilfen der E2E-Tests für Mitteilungen: legen eine erfundene Mitteilung an den Verein an, ohne
// Versand, über dieselbe Fachlogik wie der Server.
import { hefteAn } from '../../../src/lib/server/mitteilung/pflege.ts';
import { legeMitteilungAn } from '../../../src/lib/server/mitteilung/verlauf.ts';
import { hole } from './verbindung.ts';

/** Erfundene Mitteilung an alle, ohne Versand; gibt ihre Nummer zurück. */
export async function legeVereinsMitteilungAn(
	absenderId: number,
	titel: string,
	text: string,
	teil: { angeheftet?: boolean; gesendetAm?: Date } = {}
): Promise<number> {
	const { db } = hole();
	const id = await legeMitteilungAn(
		db,
		{ art: 'verein' },
		{ absenderId, titel, text, auswahl: 'alle', weg: 'kein-versand' },
		teil.gesendetAm ?? new Date()
	);
	if (teil.angeheftet) await hefteAn(db, id, true);
	return id;
}
