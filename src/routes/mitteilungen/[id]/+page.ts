import { error } from '@sveltejs/kit';
import { leiteUmBeimLaden } from '../../../lib/login/waechter.ts';
import { holeMitteilung } from '../../../lib/mitteilung/api.ts';
import type { PageLoad } from './$types';

// Läuft nur im Browser (ssr = false). Ohne Sitzung geht es zur Login-Seite (BB-FR-11).
// `mitteilung: null` heisst: Diese Mitteilung gibt es nicht (mehr).
export const load: PageLoad = async ({ fetch, params }) => {
	const id = Number(params.id);
	const r = Number.isSafeInteger(id) && id > 0 ? await holeMitteilung(id, fetch) : null;
	if (r) leiteUmBeimLaden(r, 'mitglied');
	if (r?.art === 'stoerung') error(503, 'Die Mitteilung lässt sich gerade nicht laden.');
	return { mitteilung: r?.art === 'ok' ? r.daten : null };
};
