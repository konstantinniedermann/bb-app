<script lang="ts">
	import Seitenkopf from '../../../lib/verwaltung/Seitenkopf.svelte';
	import Seiteninfo from '../../../lib/verwaltung/Seiteninfo.svelte';
	import Mitteilungsformular from '../../../lib/verwaltung/Mitteilungsformular.svelte';
	import Mitteilungsverlauf from '../../../lib/verwaltung/Mitteilungsverlauf.svelte';
	import { ladeMitteilungen } from '../../../lib/verwaltung/mitteilung-api.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// Nach dem Senden lädt die Seite den Verlauf neu, ohne neu zu navigieren.
	let verlauf = $derived(data.verlauf);
	let rueckmeldung = $state('');
	let formular = $state<Mitteilungsformular>();

	async function neuLaden() {
		const a = await ladeMitteilungen({ art: 'verein' });
		if (a.art === 'ok') verlauf = a.daten.verlauf;
	}

	// Auf der Seite steht nur die Rückmeldung der letzten Aktion: Senden nimmt den Satz zum
	// Verlauf weg, Bearbeiten, Anheften oder Löschen den Satz des Formulars.
	async function nachSenden() {
		rueckmeldung = '';
		await neuLaden();
	}

	// BB-FR-10: nach Bearbeiten, Anheften oder Löschen neu laden und es in einem Satz sagen.
	async function nachPflege(satz: string) {
		rueckmeldung = satz;
		formular?.vergissErgebnis();
		await neuLaden();
	}
</script>

<svelte:head>
	<title>Mitteilungen – myBadibeach</title>
</svelte:head>

<Seitenkopf>
	<h1>Mitteilungen</h1>
</Seitenkopf>
<Seiteninfo>
	<p>
		Mitteilungen des Vorstands an alle aktiven Mitglieder: Sie stehen in der App, auf Wunsch kommen
		sie zusätzlich per Push oder E-Mail.
	</p>
</Seiteninfo>

{#if data.darfSchreiben.mitteilungen}
	<Mitteilungsformular
		bind:this={formular}
		bezug={{ art: 'verein' }}
		vorlagen={[]}
		haupt
		stufe={2}
		onverlauf={nachSenden}
	/>
{/if}

<h2>Verlauf</h2>
<p class="leise" role="status">{rueckmeldung}</p>
<Mitteilungsverlauf
	eintraege={verlauf}
	empfaenger={false}
	onpflege={data.darfSchreiben.mitteilungen ? nachPflege : undefined}
/>
