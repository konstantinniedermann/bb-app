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

	async function neuLaden() {
		const a = await ladeMitteilungen({ art: 'verein' });
		if (a.art === 'ok') verlauf = a.daten.verlauf;
	}

	// BB-FR-10: nach Bearbeiten, Anheften oder Löschen neu laden und es in einem Satz sagen.
	async function nachPflege(satz: string) {
		rueckmeldung = satz;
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
		bezug={{ art: 'verein' }}
		vorlagen={[]}
		haupt
		stufe={2}
		onverlauf={neuLaden}
	/>
{/if}

<h2>Verschickt</h2>
<p class="leise" role="status">{rueckmeldung}</p>
<Mitteilungsverlauf
	eintraege={verlauf}
	empfaenger={false}
	onpflege={data.darfSchreiben.mitteilungen ? nachPflege : undefined}
/>
