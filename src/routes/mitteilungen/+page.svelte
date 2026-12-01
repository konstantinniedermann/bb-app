<script lang="ts">
	import Mitteilungsliste from '../../lib/mitteilung/Mitteilungsliste.svelte';
	import Zurueck from '../../lib/ui/Zurueck.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Mitteilungen – myBadibeach</title>
</svelte:head>

<Zurueck />
<h1>Mitteilungen</h1>
<Mitteilungsliste mitteilungen={data.mitteilungen} />
