import { error } from '@sveltejs/kit';
import { leiteUmBeimLaden } from '../../lib/login/waechter.ts';
import { holeMitteilungen } from '../../lib/mitteilung/api.ts';
import type { PageLoad } from './$types';

// Läuft nur im Browser (ssr = false). Ohne Sitzung geht es zur Login-Seite (BB-FR-11).
export const load: PageLoad = async ({ fetch }) => {
	const r = await holeMitteilungen(fetch);
	leiteUmBeimLaden(r, 'mitglied');
	if (r.art !== 'ok') error(503, 'Die Mitteilungen lassen sich gerade nicht laden.');
	return { mitteilungen: r.daten };
};
