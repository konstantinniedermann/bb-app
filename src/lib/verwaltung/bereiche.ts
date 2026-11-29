// RR-07: Wer welchen Bereich der Verwaltung liest und wer darin schreibt. Nur Typen aus dem
// Server, darum auch im Browser nutzbar; durchgesetzt wird an den Schnittstellen.
import type { VerwaltungsRolle } from '../server/admin/rollen.ts';

export type Bereich = 'mitglieder' | 'mitteilungen' | 'rollen';
export type Art = 'lesen' | 'schreiben';

// Matrix «Wer darf was» (docs/rollen-und-rechte.md): Jede Rolle liest und schreibt nur ihre
// Bereiche; keine vertritt eine andere. Eine neue Rolle bekommt hier ihre Zeilen.
export const BEREICHE: Record<
	Bereich,
	{ lesen: readonly VerwaltungsRolle[]; schreiben: readonly VerwaltungsRolle[] }
> = {
	mitglieder: { lesen: ['admin'], schreiben: ['admin'] },
	mitteilungen: { lesen: ['vorstand'], schreiben: ['vorstand'] },
	rollen: { lesen: ['admin'], schreiben: ['admin'] }
};

/** RR-01: Die Rechte addieren sich; eine der Rollen genügt. */
export function darf(rollen: readonly VerwaltungsRolle[], bereich: Bereich, art: Art): boolean {
	return rollen.some((r) => BEREICHE[bereich][art].includes(r));
}
