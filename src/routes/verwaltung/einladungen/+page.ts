import { error } from '@sveltejs/kit';
import { leiteUmBeimLaden } from '../../../lib/login/waechter.ts';
import { ladeEinladungen } from '../../../lib/verwaltung/mitglieder-api.ts';
import type { PageLoad } from './$types';

// BB-FR-15: Läuft nur im Browser (ssr = false). `invalidate('app:einladungen')` lädt die Liste neu.
export const load: PageLoad = async ({ fetch, depends }) => {
	depends('app:einladungen');
	const a = await ladeEinladungen(fetch);
	if (a.art === 'ok') return { zeilen: a.daten };
	leiteUmBeimLaden(a, 'verwaltung');
	error(503, 'Die Liste lässt sich gerade nicht laden.');
};
