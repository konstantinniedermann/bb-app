<script lang="ts">
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { MELDUNG, meldeSichAb, meldung } from '../../lib/login/anmelden.ts';
	import { holeSpeicher } from '../../lib/login/mailanfrage.ts';
	import { leiteUmNachAktion } from '../../lib/login/waechter.ts';
	import {
		entfernePasskey,
		kannPasskey,
		ladePasskeys,
		richtePasskeyEin,
		type PasskeyAnzeige
	} from '../../lib/login/passkey.ts';
	import { speichereRufname, type ProfilAngaben } from '../../lib/profil/angaben.ts';
	import { pruefeRufname } from '../../lib/name.ts';
	import { vergissWechsel } from '../../lib/profil/wechselanfrage.ts';
	import Benachrichtigungen from '../../lib/push/Benachrichtigungen.svelte';
	import Name from '../../lib/ui/Name.svelte';
	import { istKlappeOffen, merkeKlappe } from '../../lib/ui/klappe.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	// «Ansicht als …» ist nur ansehen (UI-Leitbild, Baustein Nur lesen): keine Taste, die speichert.
	const nurAnsehen = $derived(data.ansicht !== null);

	// Meine Angaben (BB-A-PROFIL-01, BB-A-PROFIL-02): E-Mail und Rufname als Text mit «Ändern»;
	// Name und Mitgliedernummer nur zum Lesen, sie pflegt der Verein. «Ändern» beim Rufnamen öffnet
	// das Feld an Ort und Stelle (UI-04).
	const angaben = $derived<ProfilAngaben | null>(data.angaben);
	// Stand aus `load`; nach dem Speichern mit der Antwort des Servers überschrieben. Lädt `load` neu
	// (neues `data`), gilt wieder dessen Stand.
	let rufname = $derived<string | null>(data.rufname);
	let offen = $state(false);
	let rufnameWert = $state('');
	let rufnameFehler = $state<string | null>(null);
	let formularFehler = $state<string | null>(null);
	let speichert = $state(false);
	let formular = $state<HTMLFormElement>();
	// Ungespeichert (UI-Leitbild): das Feld weicht vom geladenen Stand ab.
	const geaendert = $derived(offen && rufnameWert.trim() !== (rufname ?? ''));
	let aendernKnopf = $state<HTMLButtonElement>();

	// Hinweis nach dem E-Mail-Wechsel, bis «Schliessen».
	let emailHinweis = $state(true);
	let angabenTitel: HTMLElement | undefined;

	// Hinter dem Namen (Baustein Name) steht die Mitgliedernummer als Text.
	const personRest = $derived(
		angaben?.mitgliedernummer ? ` · Mitgliedernummer ${angaben.mitgliedernummer}` : ''
	);

	async function oeffneRufname() {
		offen = true;
		rufnameWert = rufname ?? '';
		rufnameFehler = null;
		formularFehler = null;
		await tick();
		formular?.querySelector('input')?.focus();
	}

	async function schliesse() {
		offen = false;
		rufnameFehler = null;
		formularFehler = null;
		await tick();
		aendernKnopf?.focus();
	}

	async function rufnameSpeichern(event: SubmitEvent) {
		event.preventDefault();
		if (speichert) return;
		rufnameFehler = null;
		formularFehler = null;
		// Zuerst im Browser prüfen (Grapheme statt `maxlength`); die Meldung kommt aus derselben Prüfung.
		const pruefung = pruefeRufname(rufnameWert);
		if (!pruefung.ok) {
			rufnameFehler = pruefung.fehler;
			await tick();
			formular?.querySelector('input')?.focus();
			return;
		}
		speichert = true;
		const r = await speichereRufname(rufnameWert);
		if (r.art === 'ok') {
			rufname = r.rufname;
			await schliesse();
		} else if (r.art === 'eingabe') {
			rufnameFehler = r.fehler;
			await tick();
			formular?.querySelector('input')?.focus();
		} else formularFehler = MELDUNG.stoerung;
		speichert = false;
	}

	async function hinweisSchliessen() {
		emailHinweis = false;
		// Ohne «?email=geaendert» in der Adresse, damit Neuladen den Hinweis nicht wieder zeigt.
		await goto(resolve('/profil'), { replace: true, shallow: true });
		angabenTitel?.focus();
	}

	// Nach Einrichten oder Entfernen steht hier die neu geladene Liste; bis dahin die aus `load`.
	let neueListe = $state<PasskeyAnzeige[] | null>(null);
	let neuLadenFehlt = $state(false);
	// `null` aus `load` heisst: die Liste liess sich nicht laden (Störung), nicht «keine Passkeys».
	const passkeys = $derived(neueListe ?? data.passkeys);
	const listeGestoert = $derived(neuLadenFehlt || passkeys === null);
	const passkeyMoeglich = kannPasskey();

	let fragtNach = $state<string | null>(null);
	// Fokus-Ziele: Der Fokus darf beim Umschalten der Nachfrage nicht verloren gehen.
	let titel: HTMLElement | undefined;
	let abbrechenKnopf = $state<HTMLButtonElement>();
	let einrichtenKnopf = $state<HTMLButtonElement>();
	const entfernenKnoepfe: Record<string, HTMLButtonElement | undefined> = {};
	let passkeyFehler = $state<string | null>(null);
	let passkeyLaeuft = $state(false);

	let abmeldenLaeuft = $state(false);
	let abmeldenFehler = $state<string | null>(null);

	function datum(d: Date): string {
		return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
	}

	function zuletzt(d: Date | null): string {
		if (!d) return 'noch nie';
		const heute = new Date();
		const tage = Math.round(
			(new Date(heute.getFullYear(), heute.getMonth(), heute.getDate()).getTime() -
				new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) /
				86_400_000
		);
		if (tage <= 0) return 'heute';
		if (tage === 1) return 'gestern';
		if (tage < 30) return `vor ${tage} Tagen`;
		return datum(d);
	}

	async function neuLaden() {
		const liste = await ladePasskeys();
		if (liste) {
			neueListe = liste;
			neuLadenFehlt = false;
		} else neuLadenFehlt = true;
	}

	async function nachfragen(kennung: string) {
		fragtNach = kennung;
		await tick();
		abbrechenKnopf?.focus();
	}

	async function abbrechen(kennung: string) {
		fragtNach = null;
		await tick();
		entfernenKnoepfe[kennung]?.focus();
	}

	async function einrichten() {
		if (passkeyLaeuft) return;
		passkeyLaeuft = true;
		passkeyFehler = null;
		const r = await richtePasskeyEin();
		if (r === 'ok') await neuLaden();
		else if (r === 'fehler') passkeyFehler = MELDUNG.passkeyEinrichten;
		passkeyLaeuft = false;
	}

	async function entfernen(kennung: string) {
		if (passkeyLaeuft) return;
		passkeyLaeuft = true;
		passkeyFehler = null;
		const r = await entfernePasskey(kennung);
		if (r === 'ok') {
			fragtNach = null;
			await neuLaden();
			await tick();
			(einrichtenKnopf ?? titel)?.focus();
		} else passkeyFehler = MELDUNG.stoerung;
		passkeyLaeuft = false;
	}

	// Ohne Antwort des Servers bleibt die Sitzung gültig: dann Meldung statt Login-Seite.
	async function abmelden() {
		if (abmeldenLaeuft) return;
		abmeldenLaeuft = true;
		abmeldenFehler = null;
		const r = await meldeSichAb();
		abmeldenLaeuft = false;
		if (r.art === 'ok') {
			// A-KONTO-01: Die gemerkte neue Adresse eines laufenden E-Mail-Wechsels bleibt nicht liegen.
			vergissWechsel(holeSpeicher());
			await leiteUmNachAktion({ art: 'abgemeldet' });
		} else abmeldenFehler = meldung(r, MELDUNG.stoerung);
	}
</script>

<svelte:head>
	<title>Profil – myBadibeach</title>
</svelte:head>

<h1>Profil</h1>

{#if data.emailGeaendert && emailHinweis && angaben}
	<div class="hinweis" role="status">
		<p><strong>E-Mail geändert.</strong> Ab sofort meldest du dich mit {angaben.email} an.</p>
		<button type="button" class="taste-neben" onclick={hinweisSchliessen}>Schliessen</button>
	</div>
{/if}

<!-- Anfangs zu; offen bleibt, was man offen gelassen hat (UI-Leitbild, Bewegung und Bedienung) -->
<details
	class="karte klappe"
	open={istKlappeOffen('profil-angaben')}
	ontoggle={(e) => merkeKlappe('profil-angaben', e.currentTarget.open)}
>
	<summary class="klappe-titel" bind:this={angabenTitel}>Meine Angaben</summary>
	<div>
		{#if !angaben}
			<p class="fehler" role="alert">{MELDUNG.stoerung}</p>
		{:else}
			<div class="kachel">
				<span>
					<strong>E-Mail</strong><br />{angaben.email}<br />
					<span class="leise">zugleich dein Login</span>
				</span>
				<!-- Die E-Mail ändert das Mitglied selbst, mit zwei Codes (FR-08). -->
				{#if !nurAnsehen}
					<a class="taste-neben" href={resolve('/profil/email')}>Ändern</a>
				{/if}
			</div>
			{#if offen}
				<form
					bind:this={formular}
					onsubmit={rufnameSpeichern}
					novalidate
					data-ungespeichert={geaendert ? '' : undefined}
				>
					<div class="feld">
						<label for="angabe-rufname">Rufname (freiwillig)</label>
						<input
							id="angabe-rufname"
							bind:value={rufnameWert}
							type="text"
							autocomplete="off"
							aria-invalid={rufnameFehler ? 'true' : undefined}
							aria-describedby={rufnameFehler
								? 'angabe-hilfe-rufname angabe-fehler-rufname'
								: 'angabe-hilfe-rufname'}
						/>
						{#if rufnameFehler}
							<p class="fehler" id="angabe-fehler-rufname">{rufnameFehler}</p>
						{/if}
					</div>
					<p class="leise" id="angabe-hilfe-rufname">
						Freiwillig. Unter diesem Namen sehen dich die anderen im Verein.
					</p>
					<div class="leiste">
						<button type="submit" class="taste-haupt">Rufname speichern</button>
						<button type="button" class="taste-neben" onclick={schliesse}>Abbrechen</button>
					</div>
					{#if formularFehler}
						<p class="fehler" role="alert">{formularFehler}</p>
					{/if}
				</form>
			{:else}
				<div class="kachel">
					<span>
						<strong>Rufname</strong>
						<span class="leise">(freiwillig)</span><br />
						{#if rufname}{rufname}{:else}<span class="leise">nicht angegeben</span>{/if}
					</span>
					{#if !nurAnsehen}
						<button
							type="button"
							class="taste-neben"
							bind:this={aendernKnopf}
							onclick={oeffneRufname}
						>
							Ändern
						</button>
					{/if}
				</div>
			{/if}
			<p>
				<Name name={{ rufname, vorname: angaben.vorname, nachname: angaben.nachname }} /><span
					class="leise"
				>
					{personRest}
				</span>
			</p>
			<p class="leise">
				Name und Mitgliedernummer pflegt der Verein. Stimmt etwas nicht?
				{#if data.kontakt}Schreib an {data.kontakt}.{:else}Frag beim Verein nach.{/if}
			</p>
		{/if}
	</div>
</details>

<details
	class="karte klappe"
	open={istKlappeOffen('profil-passkey')}
	ontoggle={(e) => merkeKlappe('profil-passkey', e.currentTarget.open)}
>
	<summary class="klappe-titel" bind:this={titel}>Anmelden mit Passkey</summary>
	<div>
		{#if listeGestoert}
			<p class="fehler" role="alert">{MELDUNG.stoerung}</p>
		{:else if passkeys}
			{#each passkeys as p (p.kennung)}
				<div class="kachel">
					<span>
						<strong>{p.geraet}</strong><br />
						<span class="leise">
							eingerichtet am {datum(p.eingerichtetAm)} · zuletzt {zuletzt(p.zuletztBenutzt)}
						</span>
					</span>
					{#if nurAnsehen}
						<!-- Nur ansehen: kein Entfernen -->
					{:else if fragtNach === p.kennung}
						<span role="group" aria-labelledby="nachfrage-{p.kennung}">
							<span id="nachfrage-{p.kennung}">Wirklich entfernen?</span>
							<button type="button" class="taste-neben" onclick={() => entfernen(p.kennung)}>
								Entfernen
							</button>
							<button
								type="button"
								class="taste-neben"
								bind:this={abbrechenKnopf}
								onclick={() => abbrechen(p.kennung)}
							>
								Abbrechen
							</button>
						</span>
					{:else}
						<button
							type="button"
							class="taste-neben"
							bind:this={entfernenKnoepfe[p.kennung]}
							onclick={() => nachfragen(p.kennung)}
						>
							Entfernen
						</button>
					{/if}
				</div>
			{:else}
				<p>
					Mit einem Passkey meldest du dich ohne Code an: mit Face ID, Fingerabdruck oder der
					Handy-PIN.
				</p>
			{/each}
		{/if}
		{#if passkeyMoeglich && !nurAnsehen}
			<button
				type="button"
				class="taste-neben taste-breit"
				bind:this={einrichtenKnopf}
				onclick={einrichten}
				aria-describedby={passkeyFehler ? 'passkey-fehler' : undefined}
			>
				Passkey auf diesem Gerät einrichten
			</button>
		{/if}
		{#if passkeyFehler}
			<p class="fehler" id="passkey-fehler" role="alert">{passkeyFehler}</p>
		{/if}
		<p class="leise">
			Gilt für alle Geräte mit demselben Apple- bzw. Google-Konto. Der Code per E-Mail funktioniert
			immer.
		</p>
	</div>
</details>

<Benachrichtigungen {nurAnsehen} />

<div class="karte">
	<button
		type="button"
		class="taste-neben"
		onclick={abmelden}
		aria-describedby={abmeldenFehler ? 'abmelden-fehler' : undefined}
	>
		Abmelden
	</button>
	{#if abmeldenFehler}
		<p class="fehler" id="abmelden-fehler" role="alert">{abmeldenFehler}</p>
	{/if}
</div>
