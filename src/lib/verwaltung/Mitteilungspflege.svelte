<!--
	BB-FR-10: Mitteilungen an den Verein bearbeiten, anheften oder ablösen und löschen. Die Taste
	«Ändern» einer Zeile des Verlaufs öffnet den Dialog «Ändern» (`Zeilenaktionen`), jede Aktion dort
	ihren eigenen Aktionsdialog. Nichts davon verschickt etwas neu (BB-FR-12).
-->
<script lang="ts">
	import { tick } from 'svelte';
	import { MAX_TEXT, MAX_TITEL } from '../mitteilung/vorlagen.ts';
	import Aktionsdialog from './Aktionsdialog.svelte';
	import {
		aendereMitteilung,
		hefteMitteilungAn,
		loescheMitteilung,
		type MitteilungVerlauf
	} from './mitteilung-api.ts';
	import Zeilenaktionen from './Zeilenaktionen.svelte';
	import type { Zeilenaktion } from './zeilenaktionen.ts';

	let { onfertig }: { onfertig: (satz: string) => Promise<void> } = $props();

	type Dialog = ReturnType<typeof Aktionsdialog>;

	let auswahl = $state<ReturnType<typeof Zeilenaktionen>>();
	let bearbeiten = $state<Dialog>();
	let anheften = $state<Dialog>();
	let loeschen = $state<Dialog>();
	let ziel = $state.raw<MitteilungVerlauf | null>(null);
	let titel = $state('');
	let text = $state('');

	const WEG = { 'nicht-gefunden': 'Diese Mitteilung gibt es nicht mehr.' };

	async function oeffne(e: MitteilungVerlauf, dialog: Dialog | undefined) {
		ziel = e;
		titel = e.titel;
		text = e.text;
		await tick();
		dialog?.oeffne();
	}

	/** Die Aktionen einer Zeile; drei, darum steht in der Zeile nur «Ändern». */
	export function aktionen(e: MitteilungVerlauf): Zeilenaktion[] {
		return [
			{ name: 'Bearbeiten', los: () => oeffne(e, bearbeiten) },
			{ name: e.angeheftet ? 'Ablösen' : 'Anheften', los: () => oeffne(e, anheften) },
			{ name: 'Löschen', los: () => oeffne(e, loeschen) }
		];
	}

	/** Öffnet den Dialog «Ändern» für eine Zeile. */
	export function zeige(e: MitteilungVerlauf) {
		auswahl?.zeige({ name: e.titel, text: e.text, aktionen: aktionen(e) });
	}
</script>

<Zeilenaktionen bind:this={auswahl} id="mitteilung-aendern" />

<Aktionsdialog
	bind:this={bearbeiten}
	id="mitteilung-bearbeiten"
	titel="Mitteilung bearbeiten"
	taste="Speichern"
	bereit={ziel !== null && titel.trim() !== '' && text.trim() !== ''}
	aktion={() => aendereMitteilung(ziel!.id, { titel, text })}
	erfolg="Die Mitteilung ist geändert."
	folgen={WEG}
	{onfertig}
>
	<p class="leise">Geändert wird die Mitteilung in der App. Verschickt wird nichts neu.</p>
	<div class="feld-zeile">
		<label for="mitteilung-bearbeiten-feld-titel">Titel</label>
		<input
			id="mitteilung-bearbeiten-feld-titel"
			type="text"
			maxlength={MAX_TITEL}
			autocomplete="off"
			bind:value={titel}
			aria-describedby="mitteilung-bearbeiten-feld-titel-zaehler"
		/>
		<span class="feld-hilfe" id="mitteilung-bearbeiten-feld-titel-zaehler">
			{titel.length} von {MAX_TITEL} Zeichen
		</span>
	</div>
	<div class="feld-zeile">
		<label for="mitteilung-bearbeiten-feld-text">Text</label>
		<textarea
			id="mitteilung-bearbeiten-feld-text"
			rows="8"
			maxlength={MAX_TEXT}
			bind:value={text}
			aria-describedby="mitteilung-bearbeiten-feld-text-zaehler"></textarea>
		<span class="feld-hilfe" id="mitteilung-bearbeiten-feld-text-zaehler">
			{text.length} von {MAX_TEXT} Zeichen
		</span>
	</div>
</Aktionsdialog>

<Aktionsdialog
	bind:this={anheften}
	id="mitteilung-anheften"
	titel={ziel?.angeheftet ? 'Mitteilung ablösen?' : 'Mitteilung oben anheften?'}
	taste={ziel?.angeheftet ? 'Ablösen' : 'Anheften'}
	bereit={ziel !== null}
	aktion={() => hefteMitteilungAn(ziel!.id, !ziel!.angeheftet)}
	erfolg={ziel?.angeheftet
		? 'Die Mitteilung steht wieder nach Datum.'
		: 'Die Mitteilung steht jetzt oben.'}
	folgen={WEG}
	{onfertig}
>
	<p><strong>{ziel?.titel}</strong></p>
	<p>
		{ziel?.angeheftet
			? 'Sie steht danach wieder nach ihrem Datum in der Übersicht.'
			: 'Sie steht danach zuoberst in der Übersicht und auf der Startseite.'}
	</p>
</Aktionsdialog>

<Aktionsdialog
	bind:this={loeschen}
	id="mitteilung-loeschen"
	titel="Mitteilung löschen?"
	taste="Löschen"
	bereit={ziel !== null}
	aktion={() => loescheMitteilung(ziel!.id)}
	erfolg="Die Mitteilung ist gelöscht."
	folgen={WEG}
	{onfertig}
>
	<p><strong>{ziel?.titel}</strong></p>
	<p>
		Sie verschwindet aus der Übersicht und aus dem Verlauf, mit den Zahlen des Versands. Zurückholen
		lässt sie sich nicht.
	</p>
</Aktionsdialog>
