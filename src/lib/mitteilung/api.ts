// Anfragen der Mitglieder an `/api/mitteilungen/…` (BB-FR-11) und ihre Antworten als Ergebnisse.
import { rufeAb, woerterAus, type Holen, type Json, type Vertrag } from '../abruf.ts';
import type { UebersichtEintrag } from '../server/mitteilung/uebersicht.ts';

export type Mitteilung = Json<UebersichtEintrag>;

export type Ergebnis<T> =
	{ art: 'ok'; daten: T } | { art: 'abgemeldet' } | { art: 'nicht-gefunden' } | { art: 'stoerung' };

type Wort = Exclude<Ergebnis<unknown>['art'], 'ok' | 'stoerung'>;
const VERTRAG: Vertrag<Wort> = {
	woerter: woerterAus<Wort>({ abgemeldet: true, 'nicht-gefunden': true }),
	koerper: 'pflicht'
};

async function rufe<K extends string, T>(
	pfad: string,
	schluessel: K,
	holen: Holen
): Promise<Ergebnis<T>> {
	const r = await rufeAb<Record<K, T>, Wort>(pfad, { method: 'GET' }, holen, VERTRAG);
	if (r.art === 'ok') return { art: 'ok', daten: r.daten[schluessel] };
	return r.art === 'stoerung' ? r : { art: r.art };
}

export const holeMitteilungen = (holen: Holen = fetch) =>
	rufe<'mitteilungen', Mitteilung[]>('/api/mitteilungen', 'mitteilungen', holen);

export const holeMitteilung = (id: number, holen: Holen = fetch) =>
	rufe<'mitteilung', Mitteilung>(`/api/mitteilungen/${id}`, 'mitteilung', holen);
