// Welche Mitteilungen auf der Startseite stehen (BB-FR-11, UI-Leitbild *Startseite*).

/** So viele nicht angeheftete Mitteilungen zeigt die Startseite. */
export const NEUESTE_AUF_START = 3;

/**
 * Alle angehefteten und die drei neuesten anderen; `mehr`, wenn die Übersicht weitere hat.
 * Die Liste kommt sortiert vom Server (angeheftete zuerst, dann die neueste zuerst).
 */
export function fuerStart<T extends { angeheftet: boolean }>(
	liste: T[]
): { zeigen: T[]; mehr: boolean } {
	const angeheftet = liste.filter((m) => m.angeheftet);
	const andere = liste.filter((m) => !m.angeheftet);
	return {
		zeigen: [...angeheftet, ...andere.slice(0, NEUESTE_AUF_START)],
		mehr: andere.length > NEUESTE_AUF_START
	};
}
