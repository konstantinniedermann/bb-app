<script lang="ts">
	import { afterNavigate, invalidate } from '$app/navigation';
	import { page } from '$app/state';
	import { untrack } from 'svelte';
	import Seitenkopf from '../../../lib/verwaltung/Seitenkopf.svelte';
	import Seiteninfo from '../../../lib/verwaltung/Seiteninfo.svelte';
	import Aktionsdialog from '../../../lib/verwaltung/Aktionsdialog.svelte';
	import Spaltentitel from '../../../lib/verwaltung/Spaltentitel.svelte';
	import Tabellenkopfzeile from '../../../lib/verwaltung/Tabellenkopfzeile.svelte';
	import type { Spalte } from '../../../lib/verwaltung/tabelle.ts';
	import { Tabellenstand } from '../../../lib/verwaltung/tabellen-stand.svelte.ts';
	import { tagText } from '../../../lib/verwaltung/anzeige.ts';
	import { ladeEin, type EinladungZeile } from '../../../lib/verwaltung/mitglieder-api.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const zeilen = $derived(data.zeilen);
	// Die Liste sieht, wer Mitglieder liest; einladen nur, wer sie schreibt (BB-FR-15).
	const darfEinladen = $derived(data.darfSchreiben.mitglieder);

	type Stand = EinladungZeile['stand'];
	const STAENDE: readonly { wert: Stand; text: string }[] = [
		{ wert: 'offen', text: 'noch nicht eingeladen' },
		{ wert: 'eingeladen', text: 'eingeladen' },
		{ wert: 'angemeldet', text: 'angemeldet' }
	];
	function standText(z: EinladungZeile): string {
		if (z.stand === 'offen') return 'noch nicht eingeladen';
		const am = z.eingeladenAm ? `eingeladen am ${tagText(z.eingeladenAm)}` : '';
		if (z.stand === 'eingeladen') return am;
		return am ? `angemeldet, ${am}` : 'angemeldet';
	}

	const SPALTEN: Spalte<EinladungZeile>[] = [
		{ schluessel: 'auswahl', titel: 'Auswahl', breite: { start: 3.5, min: 3.5, max: 3.5 } },
		{
			schluessel: 'name',
			titel: 'Name',
			sortwert: (z) => z.name,
			filter: { art: 'text' },
			filterwert: (z) => z.name,
			breite: { start: 14, min: 6, max: 30 }
		},
		{
			schluessel: 'nummer',
			titel: 'Nummer',
			sortwert: (z) => z.mitgliedernummer,
			filter: { art: 'text' },
			filterwert: (z) => z.mitgliedernummer,
			breite: { start: 8.75, min: 6, max: 14 }
		},
		{
			schluessel: 'einladung',
			titel: 'Einladung',
			sortwert: (z) => STAENDE.findIndex((s) => s.wert === z.stand),
			filter: { art: 'werte', werte: STAENDE },
			filterwert: (z) => z.stand,
			breite: { start: 16, min: 8, max: 26 }
		}
	];
	const TITEL = ['name', 'nummer', 'einladung'];
	const stand = new Tabellenstand('einladungen', '/verwaltung/einladungen', SPALTEN, page.url);
	afterNavigate(() => stand.sichere());
	const gezeigt = $derived(stand.zeige(zeilen));
	const anzahlen = $derived(
		Object.fromEntries(
			STAENDE.map((s) => [s.wert, zeilen.filter((z) => z.stand === s.wert).length])
		)
	);

	// Auswahl wie bei den Briefen der tco-app: Es zählen nur gezeigte Mitglieder. Blendet ein Filter
	// ein gewähltes aus, fällt es aus der Auswahl: Nie geht eine Mail an jemanden, den man nicht sieht.
	let gewaehlt = $state<number[]>([]);
	const waehlbar = $derived(gezeigt.map((z) => z.id));
	const istWaehlbar = $derived(new Set(waehlbar));
	const auswahl = $derived(gewaehlt.filter((id) => istWaehlbar.has(id)));
	const istGewaehlt = $derived(new Set(auswahl));
	const alleGewaehlt = $derived(waehlbar.length > 0 && auswahl.length === waehlbar.length);
	$effect(() => {
		const sichtbar = istWaehlbar;
		untrack(() => {
			if (gewaehlt.some((id) => !sichtbar.has(id)))
				gewaehlt = gewaehlt.filter((id) => sichtbar.has(id));
		});
	});
	const mitglieder = (n: number) => `${n} ${n === 1 ? 'Mitglied' : 'Mitglieder'}`;
	const anzahl = $derived(
		(stand.gefiltert
			? `${gezeigt.length} von ${zeilen.length} Mitgliedern`
			: mitglieder(zeilen.length)) + (darfEinladen ? ` · ${auswahl.length} gewählt` : '')
	);
	const schonEingeladen = $derived(
		zeilen.filter((z) => istGewaehlt.has(z.id) && z.stand !== 'offen').length
	);

	function waehle(id: number, an: boolean) {
		gewaehlt = an ? [...auswahl, id] : auswahl.filter((g) => g !== id);
	}

	let rueckfrage = $state<ReturnType<typeof Aktionsdialog>>();
	let ergebnis: { gesendet: number; nichtGesendet: number } | null = null;
	let rueckmeldung = $state('');

	async function einladen() {
		const a = await ladeEin([...auswahl]);
		ergebnis = a.art === 'ok' ? a.daten : null;
		// Ohne Antwort kann der Server trotzdem schon gesendet haben: neuen Stand laden, damit ein
		// zweiter Versuch nachfragt und niemand still doppelt angeschrieben wird.
		if (a.art !== 'ok') await invalidate('app:einladungen');
		return a;
	}

	async function fertig() {
		if (ergebnis) {
			const { gesendet, nichtGesendet } = ergebnis;
			rueckmeldung =
				nichtGesendet === 0
					? `${gesendet} eingeladen.`
					: `${gesendet} eingeladen, ${nichtGesendet} nicht gesendet.`;
			gewaehlt = [];
		}
		await invalidate('app:einladungen');
	}
</script>

<svelte:head>
	<title>Einladungen – myBadibeach</title>
</svelte:head>

<Seitenkopf>
	<h1>Einladungen</h1>
</Seitenkopf>
<Seiteninfo>
	<p>
		Die Einladung ist eine Mail mit dem Link zur App. Angemeldet wird danach wie immer mit einem
		Code an die E-Mail-Adresse; die Einladung enthält keinen Code.
	</p>
</Seiteninfo>

{#if darfEinladen && zeilen.length > 0}
	<div class="leiste">
		<button
			type="button"
			class="taste-haupt"
			disabled={auswahl.length === 0}
			onclick={() => rueckfrage?.oeffne()}
		>
			{mitglieder(auswahl.length)} einladen
		</button>
	</div>
{/if}

<p class="leise" role="status">{rueckmeldung}</p>

{#if zeilen.length === 0}
	<p>Es gibt keine aktiven Mitglieder.</p>
{:else}
	<Tabellenkopfzeile {stand} {anzahl} />
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="tabelle tabelle-lang tabelle-steuerung"
		{@attach stand.box}
		role="region"
		aria-label="Einladungen"
		tabindex="0"
	>
		<table {@attach stand.gesamtbreite}>
			<colgroup>
				{#each stand.spalten.filter((s) => darfEinladen || s.schluessel !== 'auswahl') as s (s.schluessel)}
					<col {@attach stand.breite(s.schluessel)} />
				{/each}
			</colgroup>
			<thead>
				<tr>
					{#if darfEinladen}
						<th scope="col" class="klebt-links">
							<input
								type="checkbox"
								aria-label="Alle gezeigten auswählen"
								checked={alleGewaehlt}
								disabled={waehlbar.length === 0}
								onchange={(e) => (gewaehlt = e.currentTarget.checked ? [...waehlbar] : [])}
							/>
						</th>
					{/if}
					{#each TITEL as k (k)}
						<Spaltentitel
							{stand}
							schluessel={k}
							anzahlen={k === 'einladung' ? anzahlen : undefined}
						/>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each gezeigt as z (z.id)}
					<tr>
						{#if darfEinladen}
							<td class="klebt-links">
								<input
									type="checkbox"
									aria-label="Auswählen: {z.name}"
									checked={istGewaehlt.has(z.id)}
									onchange={(e) => waehle(z.id, e.currentTarget.checked)}
								/>
							</td>
						{/if}
						<td><span class="zelle-kurz" title={z.name}><strong>{z.name}</strong></span></td>
						<td>{z.mitgliedernummer ?? ''}</td>
						<td>{standText(z)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	{#if gezeigt.length === 0}
		<p class="leise">Keine Mitglieder gefunden. Prüf den Filter.</p>
	{/if}
{/if}

{#if darfEinladen}
	<Aktionsdialog
		bind:this={rueckfrage}
		id="einladen"
		titel="Mitglieder einladen"
		taste="Einladen"
		bereit={auswahl.length > 0}
		aktion={einladen}
		erfolg=""
		onfertig={fertig}
	>
		<p>
			{auswahl.length === 1 ? '1 Mitglied bekommt' : `${auswahl.length} Mitglieder bekommen`} eine Mail
			mit dem Link zur App.
		</p>
		{#if schonEingeladen > 0}
			<p>
				Darunter {schonEingeladen === 1 ? 'ist 1' : `sind ${schonEingeladen}`} schon eingeladen oder angemeldet;
				{schonEingeladen === 1 ? 'es bekommt' : 'sie bekommen'} die Einladung nochmals.
			</p>
		{/if}
	</Aktionsdialog>
{/if}
