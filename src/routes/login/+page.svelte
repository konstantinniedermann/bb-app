<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { MELDUNG } from '../../lib/login/anmelden.ts';
	import { holeSpeicher, vergissMailanfrage } from '../../lib/login/mailanfrage.ts';
	import { kannPasskey, meldeMitPasskeyAn } from '../../lib/login/passkey.ts';

	const passkeyMoeglich = kannPasskey();
	let passkeyFehler = $state<string | null>(null);
	let passkeyLaeuft = $state(false);

	async function mitPasskey() {
		if (passkeyLaeuft) return;
		passkeyLaeuft = true;
		passkeyFehler = null;
		const r = await meldeMitPasskeyAn();
		if (r === 'ok') {
			vergissMailanfrage(holeSpeicher());
			await goto(resolve('/'));
			return;
		}
		passkeyLaeuft = false;
		if (r === 'falsch') passkeyFehler = MELDUNG.passkeyFalsch;
		else if (r === 'zu-viele') passkeyFehler = MELDUNG.zuViele;
		else if (r === 'stoerung') passkeyFehler = MELDUNG.stoerung;
	}
</script>

<svelte:head>
	<title>Anmelden – myBadibeach</title>
</svelte:head>

<h1>Anmelden</h1>

{#if passkeyMoeglich}
	<div class="karte">
		<h2>Mit Passkey</h2>
		<p>Am schnellsten: mit Face ID, Fingerabdruck oder Handy-PIN.</p>
		<button
			type="button"
			class="taste-neben taste-breit"
			onclick={mitPasskey}
			aria-describedby={passkeyFehler ? 'passkey-fehler' : undefined}
		>
			Mit Passkey anmelden
		</button>
		{#if passkeyFehler}
			<p class="fehler" id="passkey-fehler" role="alert">{passkeyFehler}</p>
		{/if}
		<p class="leise">Noch keinen? Nach dem Login richtest du ihn mit einem Tipp ein.</p>
	</div>
{/if}

<div class="karte">
	<h2>Mit Code</h2>
	<p>Wir schicken dir einen Code an deine E-Mail-Adresse.</p>
	<a class="taste-haupt taste-breit" href={resolve('/login/mail')}>Code per E-Mail anfordern</a>
</div>
