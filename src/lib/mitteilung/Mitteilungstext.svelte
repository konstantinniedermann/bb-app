<!--
	BB-FR-10: Text einer Mitteilung, nur Absätze und Links (UI-Leitbild, Mitteilungen). Alles ist
	Text; ein Link ist nur `http` oder `https` (`absaetze` in `text.ts`). Ohne Leerraum zwischen den
	Teilen: Er stünde sonst sichtbar im Text (`.mehrzeilig`) und im Link.
-->
<script lang="ts">
	import { absaetze } from './text.ts';

	let { text }: { text: string } = $props();

	const teile = $derived(absaetze(text));
</script>

{#each teile as absatz, i (i)}
	<!-- prettier-ignore -->
	<p class="mehrzeilig">{#each absatz as t, j (j)}{#if t.art === 'link'}<a class="adresse" href={t.href} rel="noopener noreferrer external" target="_blank">{t.text}</a>{:else}{t.text}{/if}{/each}</p>
{/each}
