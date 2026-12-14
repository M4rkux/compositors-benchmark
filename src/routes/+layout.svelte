<script lang="ts">
	import '@fontsource-variable/inter';
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { onMount } from 'svelte';
	import { detectLang, setLang, t } from '#lib/i18n.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// The page is prerendered in Portuguese; switch to the visitor's language once it loads.
	onMount(() => setLang(detectLang(), false));
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>{t('pageTitle')}</title>
</svelte:head>

{@render children()}
