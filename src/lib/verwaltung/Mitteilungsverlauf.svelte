<script lang="ts">
	import { kuerze } from '../mitteilung/vorlagen.ts';
	import Name from '../ui/Name.svelte';
	import { zeitText } from './anzeige.ts';
	import Mitteilungspflege from './Mitteilungspflege.svelte';
	import { WEG_NAMEN, auswahlText, zahlenText, type MitteilungVerlauf } from './mitteilung-api.ts';

	// Spec Ziel 12: wann, von wem, Titel und Text, Empfänger und Weg in Worten, Zahlen; neueste
	// zuerst (so liefert sie der Server). Nie die Namen der Empfänger. Mit `onpflege` (Verein, nur
	// wer schreiben darf) je Zeile die Taste «Ändern» (BB-FR-10); `onpflege` lädt neu und meldet.
	// `empfaenger: false` beim Verein: Dort geht jede Mitteilung an alle (BB-FR-12).
	let {
		eintraege,
		empfaenger = true,
		onpflege
	}: {
		eintraege: MitteilungVerlauf[];
		empfaenger?: boolean;
		onpflege?: (satz: string) => Promise<void>;
	} = $props();

	let pflege = $state<ReturnType<typeof Mitteilungspflege>>();
</script>

{#if eintraege.length === 0}
	<p class="leise">Noch keine Mitteilungen.</p>
{:else}
	<p class="leise">Neueste zuerst, ohne die Namen der Empfänger.</p>
	{#if onpflege}
		<div class="tabelle" role="region" aria-label="Verlauf der Mitteilungen">
			{@render tabelle()}
		</div>
	{:else}
		<!-- Ohne Links in der Tabelle: der Bereich selbst ist per Tastatur scrollbar (WCAG 2.1.1). -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="tabelle" role="region" aria-label="Verlauf der Mitteilungen" tabindex="0">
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
				<th>Datum</th><th>Von</th><th>Mitteilung</th>{#if empfaenger}<th>Empfänger</th>{/if}<th>
					Weg
				</th><th> Erreicht </th>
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
							<span
								class="zelle-kurz"
								id="mitteilung-{e.id}"
								title="{e.titel}: {kuerze(e.text, 200)}"
							>
								<strong>{e.titel}</strong>
								{e.text}
							</span>
							{#if e.angeheftet}<span class="plakette">angeheftet</span>{/if}
						</div>
					</td>
					{#if empfaenger}<td>{auswahlText(e.auswahl)}</td>{/if}
					<td>{WEG_NAMEN[e.weg]}</td>
					<td>{e.weg === 'kein-versand' ? 'nur in der App' : zahlenText(e)}</td>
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
