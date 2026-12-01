// Schnittstellen der Mitglieder zu Mitteilungen (FR-40, FR-41, BB-FR-11): Themen und Push-Abo
// dieses Geräts, die Übersicht und eine einzelne Mitteilung.
// Die der Verwaltung stehen in `verwaltung-schnittstellen.ts`.
import {
	antwort,
	eingabeFehler,
	formatFehler,
	istJson,
	jetzt,
	leseKoerper,
	mitSitzung,
	nichtGefunden,
	type Ereignis
} from '../http.ts';
import type { RequestEvent } from '@sveltejs/kit';
import type { AngemeldetesKonto } from '../login/sitzung.ts';
import { parseId } from '../parse-id.ts';
import { loescheAbo, pruefeAbo, speichereAbo } from './abo.ts';
import { ladeEinstellungen, pruefeThemen, setzeThemen } from './themen.ts';
import type { MitteilungDienste } from './typen.ts';
import { ladeEinzelne, ladeUebersicht } from './uebersicht.ts';

async function stand(d: MitteilungDienste, konto: AngemeldetesKonto) {
	return {
		...(await ladeEinstellungen(d.db, konto.kontoId, konto.sitzungHash)),
		schluessel: d.vapidOeffentlich
	};
}

export function getBenachrichtigungen(d: MitteilungDienste, e: Ereignis): Promise<Response> {
	return mitSitzung(e, async (konto) => antwort(200, await stand(d, konto)));
}

export async function postThemen(d: MitteilungDienste, e: Ereignis): Promise<Response> {
	if (!istJson(e)) return formatFehler();
	return mitSitzung(e, async (konto) => {
		const themen = pruefeThemen((await leseKoerper(e)).themen);
		if (!themen) return eingabeFehler();
		await setzeThemen(d.db, konto.kontoId, themen);
		return antwort(200, await stand(d, konto));
	});
}

export async function postAbo(d: MitteilungDienste, e: Ereignis): Promise<Response> {
	if (!istJson(e)) return formatFehler();
	return mitSitzung(e, async (konto) => {
		if (d.vapidOeffentlich === null) return antwort(409, { fehler: 'push-aus' });
		const p = pruefeAbo(await leseKoerper(e));
		if (!p.ok) return eingabeFehler();
		await speichereAbo(d.db, konto.kontoId, konto.sitzungHash, p.abo, jetzt(d));
		return antwort(200, { pushHier: true });
	});
}

export async function postAboLoeschen(d: MitteilungDienste, e: Ereignis): Promise<Response> {
	if (!istJson(e)) return formatFehler();
	return mitSitzung(e, async (konto) => {
		await loescheAbo(d.db, konto.sitzungHash);
		return antwort(200, { pushHier: false });
	});
}

/** BB-FR-11: alle Mitteilungen der Übersicht. */
export function getMitteilungen(d: MitteilungDienste, e: Ereignis): Promise<Response> {
	return mitSitzung(e, async () => antwort(200, { mitteilungen: await ladeUebersicht(d.db) }));
}

/** BB-FR-11: eine Mitteilung; unbekannt oder nicht in der Übersicht → 404. */
export function getMitteilung(
	d: MitteilungDienste,
	e: Ereignis & Pick<RequestEvent, 'params'>
): Promise<Response> {
	return mitSitzung(e, async () => {
		const id = parseId(e.params.id);
		const m = id === null ? null : await ladeEinzelne(d.db, id);
		return m ? antwort(200, { mitteilung: m }) : nichtGefunden();
	});
}

// Die Schnittstellen der Mitglieder zu Mitteilungen; die Grundprüfung
// (`src/lib/server/grundpruefung.db.test.ts`) läuft über jeden Eintrag.
export const MITTEILUNG_SCHNITTSTELLEN = {
	getBenachrichtigungen,
	postThemen,
	postAbo,
	postAboLoeschen,
	getMitteilungen,
	getMitteilung
} satisfies Record<
	string,
	(d: MitteilungDienste, e: Ereignis & Pick<RequestEvent, 'params'>) => Promise<Response>
>;
