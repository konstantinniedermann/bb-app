<!--
	FR-46: Rückfrage der Verwaltung als `<dialog class="karte">`: Inhalt der Seite, darunter Fehler,
	dann Abbrechen, wahlweise eine zweite Entscheidung (`neben`) und die Haupttaste. Bei Erfolg und
	bei den Antworten in `folgen` (der Stand hat sich inzwischen geändert) schliesst der Dialog und
	`onfertig` lädt die Seite neu und sagt es in einem Satz. Mit `benachrichtigen` steht über der
	Haupttaste das Häkchen «Mitglied benachrichtigen» (FR-56); jedes Öffnen setzt es auf den
	Standard, und die Haupttaste schickt seinen Wert mit. Die zweite Entscheidung schickt es nicht.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Antwort } from './api.ts';
	import Benachrichtigen from './Benachrichtigen.svelte';
	import { fehlerText } from './anzeige.ts';
	import { leiteUm } from './umleiten.ts';

	type Art = Antwort<unknown>['art'];

	type Props = {
		id: string;
		titel: string;
		taste: string;
		/** Die Haupttaste geht erst, wenn alles gewählt ist. */
		bereit?: boolean;
		/** Es gibt nichts auszuführen (etwa kein Ziel); dann steht nur «Abbrechen». */
		ohneHaupttaste?: boolean;
		/** Häkchen «Mitglied benachrichtigen»: Standard beim Öffnen und wahlweise eigener Text. */
		benachrichtigen?: { standard: boolean; text?: string };
		/** `trotzdem` ist immer `false`: Kein Aufrufer nutzt es mehr (nur die Signatur bleibt). */
		aktion: (trotzdem: boolean, benachrichtigen: boolean) => Promise<Antwort<unknown>>;
		erfolg: string;
		/**
		 * Zweite Entscheidung vor der Haupttaste, mit eigenem Satz bei Erfolg; gesperrt wie die
		 * Haupttaste, `folgen` gelten für beide.
		 */
		neben?: { taste: string; aktion: () => Promise<Antwort<unknown>>; erfolg: string };
		folgen?: Partial<Record<Art, string>>;
		onfertig: (satz: string) => Promise<void>;
		onschliessen?: () => void;
		children: Snippet;
	};

	let {
		id,
		titel,
		taste,
		bereit = true,
		ohneHaupttaste = false,
		benachrichtigen,
		aktion,
		erfolg,
		neben,
		folgen = {},
		onfertig,
		onschliessen,
		children
	}: Props = $props();

	let dialog = $state<HTMLDialogElement>();
	let laeuft = $state(false);
	let fehler = $state<string | null>(null);
	let haekchen = $state(false);
	// Zählt jedes Öffnen und jede neue Wahl: Eine Antwort auf einen älteren Stand zeigt keine
	// Fehler mehr an und schliesst den Dialog nicht.
	let stand = 0;

	/**
	 * Öffnet den Dialog ohne Fehler vom letzten Mal, das Häkchen auf dem Standard. Eine
	 * neue Wahl (`verwerfe`) lässt das Häkchen, wie der Admin es gesetzt hat.
	 */
	export function oeffne() {
		verwerfe();
		haekchen = benachrichtigen?.standard ?? false;
		dialog?.showModal();
	}

	/** Nach einer neuen Wahl gelten die Fehler nicht mehr. */
	export function verwerfe() {
		stand++;
		fehler = null;
	}

	async function ausfuehren(
		los: (trotzdem: boolean, benachrichtigen: boolean) => Promise<Antwort<unknown>>,
		satzBeiErfolg: string
	) {
		if (laeuft || !bereit) return;
		laeuft = true;
		fehler = null;
		// Wirft etwas (z. B. das Neuladen in `onfertig`), bleibt die Haupttaste nicht gesperrt.
		try {
			const nr = stand;
			const a = await los(false, haekchen);
			if (await leiteUm(a)) {
				dialog?.close();
				return;
			}
			const satz = a.art === 'ok' ? satzBeiErfolg : folgen[a.art];
			// Wurde der Dialog inzwischen geschlossen, neu geöffnet oder etwas anderes gewählt, gehören
			// Fehler zu keinem Dialog mehr. Ein geänderter Stand lädt trotzdem neu.
			if (nr !== stand || !dialog?.open) {
				if (satz !== undefined) await onfertig(satz);
				return;
			}
			if (satz === undefined) {
				fehler = fehlerText(a);
			} else {
				dialog.close();
				await onfertig(satz);
			}
		} finally {
			laeuft = false;
		}
	}
</script>

<dialog class="karte" bind:this={dialog} aria-labelledby="{id}-titel" onclose={onschliessen}>
	<h2 id="{id}-titel">{titel}</h2>
	{@render children()}
	{#if benachrichtigen && !ohneHaupttaste}
		<Benachrichtigen bind:an={haekchen} text={benachrichtigen.text} />
	{/if}
	{#if fehler}
		<p class="fehler" role="alert">{fehler}</p>
	{/if}
	<div class="leiste">
		<button type="button" class="taste-neben" onclick={() => dialog?.close()}>Abbrechen</button>
		{#if neben}
			{@const n = neben}
			<button
				type="button"
				class="taste-neben"
				disabled={!bereit || laeuft}
				onclick={() => ausfuehren(n.aktion, n.erfolg)}>{n.taste}</button
			>
		{/if}
		{#if !ohneHaupttaste}
			<button
				type="button"
				class="taste-haupt"
				disabled={!bereit || laeuft}
				onclick={() => ausfuehren(aktion, erfolg)}>{taste}</button
			>
		{/if}
	</div>
</dialog>
