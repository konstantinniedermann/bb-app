<script lang="ts">
	import Name from '../ui/Name.svelte';
	import { zeitText } from './anzeige.ts';
	import Mitteilungspflege from './Mitteilungspflege.svelte';
	import { WEG_NAMEN, auswahlText, zahlenText, type MitteilungVerlauf } from './mitteilung-api.ts';

	// Spec Ziel 12: wann, von wem, Titel und Text, Empfänger und Weg in Worten, Zahlen; neueste
	// zuerst (so liefert sie der Server). Nie die Namen der Empfänger. Mit `onpflege` (Verein, nur
	// wer schreiben darf) je Zeile die Taste «Ändern» (BB-FR-10); `onpflege` lädt neu und meldet.
	let {
		eintraege,
		onpflege
	}: { eintraege: MitteilungVerlauf[]; onpflege?: (satz: string) => Promise<void> } = $props();

	let pflege = $state<ReturnType<typeof Mitteilungspflege>>();
</script>

{#if eintraege.length === 0}
	<p class="leise">Noch keine Mitteilungen verschickt.</p>
{:else}
	<p class="leise">Neueste zuerst, ohne die Namen der Empfänger.</p>
	{#if onpflege}
		<div class="tabelle" role="region" aria-label="Verschickte Mitteilungen">
			{@render tabelle()}
		</div>
	{:else}
		<!-- Ohne Links in der Tabelle: der Bereich selbst ist per Tastatur scrollbar (WCAG 2.1.1). -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="tabelle" role="region" aria-label="Verschickte Mitteilungen" tabindex="0">
			{@render tabelle()}
		</div>
	{/if}
{/if}

{#if onpflege}
	<Mitteilungspflege bind:this={pflege} onfertig={onpflege} />
{/if}

{#snippet tabelle()}
	<table>
		<thead>
			<tr>
				<th>Gesendet</th><th>Von</th><th>Mitteilung</th><th>Empfänger</th><th>Weg</th><th>
					Erreicht
				</th>
				{#if onpflege}<th>Aktion</th>{/if}
			</tr>
		</thead>
		<tbody>
			{#each eintraege as e (e.id)}
				<tr>
					<td>{zeitText(e.gesendetAm)}</td>
					<td>
						{#if e.absender}<Name name={e.absender} form="nachname-zuerst" />{:else}gelöschtes Konto{/if}
					</td>
					<td>
						<div class="zelle-dehnbar">
							<span class="zelle-kurz" id="mitteilung-{e.id}" title="{e.titel}: {e.text}">
								<strong>{e.titel}</strong>
								{e.text}
							</span>
							{#if e.angeheftet}<span class="plakette">angeheftet</span>{/if}
						</div>
					</td>
					<td>{auswahlText(e.auswahl)}</td>
					<td>{WEG_NAMEN[e.weg]}</td>
					<td>{zahlenText(e)}</td>
					{#if onpflege}
						<td>
							<button
								type="button"
								class="taste-neben"
								aria-describedby="mitteilung-{e.id}"
								onclick={() => pflege?.zeige(e)}
							>
								Ändern
							</button>
						</td>
					{/if}
				</tr>
			{/each}
		</tbody>
	</table>
{/snippet}
