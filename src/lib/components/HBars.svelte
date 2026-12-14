<script lang="ts">
	// One bar per compositor.
	import { barPath, color, niceMax, ticks, showTip, hideTip } from '#lib/chart.svelte.ts';
	import { fmt, fmtPct, t } from '#lib/i18n.svelte.ts';

	interface Row {
		id: string;
		label: string;
		value: number;
	}
	let {
		rows,
		unit,
		digits = 1,
		higherBetter = true,
		title
	}: { rows: Row[]; unit: string; digits?: number; higherBetter?: boolean; title: string } = $props();

	let width = $state(480);
	const rowH = 40, barH = 20, padL = 104, padR = 64, padT = 4, padB = 28;
	const H = $derived(padT + rowH * rows.length + padB);
	const max = $derived(niceMax(Math.max(...rows.map((r) => r.value)) * 1.02));
	const tk = $derived(ticks(max, width < 400 ? 4 : 6));
	const x = (v: number) => padL + (v / max) * (width - padL - padR);
	const best = $derived(
		higherBetter ? Math.max(...rows.map((r) => r.value)) : Math.min(...rows.map((r) => r.value))
	);
</script>

<div class="chart" bind:clientWidth={width}>
	{#if !rows.length}
		<p class="empty">{t('noRun')}</p>
	{:else}
		<svg
			width={width}
			height={H}
			role="img"
			aria-label="{title}: {rows.map((r) => `${r.label} ${fmt(r.value, digits)} ${unit}`).join(', ')}"
		>
			{#each tk as v (v)}
				<line x1={x(v)} x2={x(v)} y1={padT} y2={H - padB} class={v === 0 ? 'axis' : 'gridline'} />
				<text x={x(v)} y={H - 8} text-anchor="middle" class="muted">{Number.isInteger(v) ? fmt(v, 0) : fmt(v, 1)}</text>
			{/each}
			{#each rows as r, i (r.id)}
				{@const y = padT + i * rowH + (rowH - barH) / 2}
				<text x={padL - 12} y={y + barH / 2 + 4.5} text-anchor="end" class="cat">{r.label}</text>
				<path d={barPath(padL, y, x(r.value) - padL, barH)} fill={color(r.id)} />
				<text x={x(r.value) + 8} y={y + barH / 2 + 4.5} class="val" class:best={rows.length > 1 && r.value === best}>
					{fmt(r.value, digits)}
				</text>
				<rect
					x="0"
					y={padT + i * rowH}
					width={width}
					height={rowH}
					class="hit"
					role="presentation"
					onpointermove={(e) =>
						showTip(e, r.label, title, [
							{ id: r.id, label: t('value'), value: `${fmt(r.value, digits)} ${unit}`, bold: true },
							...(rows.length > 1
								? [{ label: t('vsBestShort'), value: r.value === best ? t('best') : fmtPct((r.value / best - 1) * 100) }]
								: [])
						])}
					onpointerleave={hideTip}
				/>
			{/each}
		</svg>
	{/if}
</div>
