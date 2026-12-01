<script lang="ts">
	import { resolve } from '$app/paths';
	import Mitteilungstext from '../../../lib/mitteilung/Mitteilungstext.svelte';
	import { datumText } from '../../../lib/mitteilung/text.ts';
	import { nameText } from '../../../lib/name.ts';
	import Zurueck from '../../../lib/ui/Zurueck.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const m = $derived(data.mitteilung);
</script>

<svelte:head>
	<title>{m?.titel ?? 'Mitteilung'} – myBadibeach</title>
</svelte:head>

<Zurueck />
{#if m === null}
	<div class="karte">
		<h1>Mitteilung nicht gefunden</h1>
		<p>Diese Mitteilung gibt es nicht mehr.</p>
		<p><a href={resolve('/mitteilungen')}>Alle Mitteilungen</a></p>
	</div>
{:else}
	<h1>{m.titel}</h1>
	<p class="leise">
		{m.absender ? nameText(m.absender, 'vorname-zuerst') : 'Vorstand'} · {datumText(m.gesendetAm)}
		{#if m.geaendertAm}<br />geändert am {datumText(m.geaendertAm)}{/if}
	</p>
	<section class="karte" aria-label="Text der Mitteilung">
		<Mitteilungstext text={m.text} />
	</section>
{/if}
