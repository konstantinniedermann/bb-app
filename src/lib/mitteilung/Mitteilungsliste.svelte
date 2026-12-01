<!--
	BB-FR-11: Mitteilungen als Kacheln (UI-Leitbild, Startseite und Mitteilungen): Titel, darunter
	leise Datum und der Anfang des Texts; angeheftete hervorgehoben mit Plakette. Die Reihenfolge
	kommt vom Server.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Mitteilung } from './api.ts';
	import { anfang, datumText } from './text.ts';

	let { mitteilungen }: { mitteilungen: Mitteilung[] } = $props();
</script>

{#each mitteilungen as m (m.id)}
	<a
		class="karte kachel"
		class:hervor={m.angeheftet}
		href={resolve('/mitteilungen/[id]', { id: String(m.id) })}
	>
		<span>
			<strong>{m.titel}</strong>
			{#if m.angeheftet}<br /><span class="plakette">angeheftet</span>{/if}
			<br /><span class="leise">{datumText(m.gesendetAm)} · {anfang(m.text)}</span>
		</span>
		<span class="kachel-pfeil" aria-hidden="true">›</span>
	</a>
{:else}
	<p class="leise">Noch keine Mitteilungen.</p>
{/each}
