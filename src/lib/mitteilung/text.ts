// Text einer Mitteilung anzeigen (BB-FR-10): nur Absätze und Links, nie HTML. Die Oberfläche
// setzt die Teile als Text bzw. als `<a>` zusammen; ein Link ist nur `http` oder `https`.
import { kuerze } from './vorlagen.ts';

export type Teil = { art: 'text'; text: string } | { art: 'link'; href: string; text: string };

// Bis zum nächsten Leerraum, Anführungszeichen oder spitzer Klammer.
const LINK = /https?:\/\/[^\s<>"']+/g;
// Satzzeichen am Ende gehören zum Satz, nicht zum Link; eine Klammer nur, wenn sie keine im
// Link schliesst (`…/Badi_(Olten)`).
const SATZ_ENDE = /[.,;:!?)]+$/;

function ohneSatzende(link: string): string {
	let l = link.replace(SATZ_ENDE, '');
	while (link.length > l.length && link[l.length] === ')') {
		const offen = (l.match(/\(/g) ?? []).length;
		const zu = (l.match(/\)/g) ?? []).length;
		if (offen <= zu) break;
		l += ')';
	}
	return l;
}

function teile(absatz: string): Teil[] {
	const ergebnis: Teil[] = [];
	let rest = 0;
	const text = (t: string) => {
		if (t === '') return;
		const letzter = ergebnis.at(-1);
		if (letzter?.art === 'text') letzter.text += t;
		else ergebnis.push({ art: 'text', text: t });
	};
	for (const treffer of absatz.matchAll(LINK)) {
		const start = treffer.index;
		const link = ohneSatzende(treffer[0]);
		text(absatz.slice(rest, start));
		ergebnis.push({ art: 'link', href: link, text: link });
		rest = start + link.length;
	}
	text(absatz.slice(rest));
	return ergebnis;
}

/** Absätze an Leerzeilen; ein einfacher Umbruch bleibt im Absatz (CSS `.mehrzeilig`). */
export function absaetze(text: string): Teil[][] {
	return text
		.split(/\n[ \t]*\n+/)
		.map((a) => a.replace(/^\n+|\n+$/g, ''))
		.filter((a) => a.trim() !== '')
		.map(teile);
}

/** BB-FR-11: höchstens so viele Zeichen in der Übersicht. */
export const MAX_ANFANG = 120;

/** Einzeilig für die Übersicht, gekürzt mit «…». */
export const anfang = (text: string) => kuerze(text.replace(/\s+/g, ' ').trim(), MAX_ANFANG);

const DATUM = new Intl.DateTimeFormat('de-CH', {
	timeZone: 'Europe/Zurich',
	day: 'numeric',
	month: 'long',
	year: 'numeric'
});

/** z. B. `2. November 2026`; mit Jahr, weil ältere Mitteilungen in der Übersicht bleiben. */
export const datumText = (iso: string) => DATUM.format(new Date(iso));
