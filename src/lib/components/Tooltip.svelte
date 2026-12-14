<script lang="ts">
	import { tip, color } from '#lib/chart.svelte.ts';

	let w = $state(0);
	let h = $state(0);
	let vw = $state(1000);
	let vh = $state(800);

	const left = $derived(tip.x + 16 + w > vw - 8 ? tip.x - w - 16 : tip.x + 16);
	const top = $derived(tip.y + 16 + h > vh - 8 ? tip.y - h - 16 : tip.y + 16);
</script>

<svelte:window bind:innerWidth={vw} bind:innerHeight={vh} />

<div
	class="tip"
	role="tooltip"
	class:show={tip.show}
	style:left="{left}px"
	style:top="{top}px"
	bind:clientWidth={w}
	bind:clientHeight={h}
>
	<div class="t">{tip.title}</div>
	{#if tip.desc}<div class="d">{tip.desc}</div>{/if}
	{#each tip.rows as r, i (i)}
		<div class="r">
			<span>
				{#if r.id}<i class="sw" style:background={color(r.id)}></i>{/if}
				{r.label}
			</span>
			<b class:bold={r.bold}>{r.value}</b>
		</div>
	{/each}
</div>

<style>
	.tip {
		position: fixed;
		z-index: 50;
		pointer-events: none;
		opacity: 0;
		transition: opacity 0.1s;
		background: var(--surface-1);
		border: 1px solid var(--border);
		border-radius: 10px;
		padding: 10px 12px;
		font-size: 13px;
		box-shadow: var(--shadow-lg);
		min-width: 190px;
		max-width: 300px;
	}
	.show {
		opacity: 1;
	}
	.t {
		font-weight: 650;
		margin-bottom: 2px;
	}
	.d {
		color: var(--text-secondary);
		margin-bottom: 8px;
		line-height: 1.45;
	}
	.r {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		font-variant-numeric: tabular-nums;
		padding: 1px 0;
	}
	.r span {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		color: var(--text-secondary);
	}
	b {
		font-weight: 450;
	}
	b.bold {
		font-weight: 700;
	}
</style>
