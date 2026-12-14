<script lang="ts">
	// Rows of categories (optionally under group headings), one bar per compositor in each row.
	import { barPath, color, niceMax, ticks, showTip, hideTip } from '#lib/chart.svelte.ts';
	import { fmt, t } from '#lib/i18n.svelte.ts';

	export interface GRow {
		label: string;
		desc?: string;
		values: number[];
	}
	export interface GGroup {
		title?: string;
		rows: GRow[];
	}
	let {
		series,
		groups,
		unit,
		digits = 2,
		higherBetter = false
	}: {
		series: { id: string; label: string }[];
		groups: GGroup[];
		unit: string;
		digits?: number;
		higherBetter?: boolean;
	} = $props();

	let width = $state(900);
	const barH = 14, gap = 3, rowPad = 12, headH = 34, padT = 0, padB = 28, padR = 60;
	const padL = $derived(width < 560 ? 128 : 220);
	const rowH = $derived(series.length * (barH + gap) - gap + rowPad * 2);

	interface Laid {
		kind: 'head' | 'row';
		y: number;
		title?: string;
		row?: GRow;
		first?: boolean;
	}
	const layout = $derived.by(() => {
		const out: Laid[] = [];
		let y = padT;
		for (const g of groups) {
			if (!g.rows.length) continue;
			if (g.title) {
				out.push({ kind: 'head', y, title: g.title });
				y += headH;
			}
			g.rows.forEach((row, i) => {
				out.push({ kind: 'row', y, row, first: i === 0 });
				y += rowH;
			});
		}
		return { items: out, bottom: y };
	});
	const H = $derived(layout.bottom + padB);
	const max = $derived(niceMax(Math.max(...groups.flatMap((g) => g.rows.flatMap((r) => r.values))) * 1.04));
	const tk = $derived(ticks(max, width < 560 ? 4 : 6));
	const x = (v: number) => padL + (v / max) * (width - padL - padR);
	const bestOf = (vals: number[]) => (higherBetter ? Math.max(...vals) : Math.min(...vals));
	const tickLabel = (v: number) => (Number.isInteger(v) ? fmt(v, 0) : fmt(v, v * 10 === Math.round(v * 10) ? 1 : 2));
</script>

<div class="chart" bind:clientWidth={width}>
	{#if !series.length}
		<p class="empty">{t('noRun')}</p>
	{:else}
		<svg width={width} height={H} role="img" aria-label="{groups.map((g) => g.title).filter(Boolean).join(', ')} ({unit})">
			{#each tk as v, i (v)}
				<line x1={x(v)} x2={x(v)} y1={padT} y2={H - padB} class={v === 0 ? 'axis' : 'gridline'} />
				<text x={x(v)} y={H - 8} text-anchor="middle" class="muted">
					{tickLabel(v)}{i === tk.length - 1 ? ` ${unit}` : ''}
				</text>
			{/each}
			{#each layout.items as it, k (k)}
				{#if it.kind === 'head'}
					<text x="0" y={it.y + 22} class="grp">{it.title}</text>
				{:else if it.row}
					{@const row = it.row}
					{@const best = bestOf(row.values)}
					{#if !it.first}
						<line x1="0" x2={width - padR} y1={it.y} y2={it.y} class="sep" />
					{/if}
					<text x={padL - 14} y={it.y + rowH / 2 + 4.5} text-anchor="end" class="cat">{row.label}</text>
					{#each series as s, j (s.id)}
						{@const by = it.y + rowPad + j * (barH + gap)}
						<path d={barPath(padL, by, x(row.values[j]) - padL, barH)} fill={color(s.id)} />
						<text
							x={x(row.values[j]) + 6}
							y={by + barH - 3}
							class="val small"
							class:best={series.length > 1 && row.values[j] === best}>{fmt(row.values[j], digits)}</text
						>
					{/each}
					<rect
						x="0"
						y={it.y}
						width={width}
						height={rowH}
						class="hit"
						role="presentation"
						onpointermove={(e) =>
							showTip(
								e,
								row.label,
								row.desc ?? '',
								series.map((s, j) => ({
									id: s.id,
									label: s.label,
									value: `${fmt(row.values[j], digits)} ${unit}`,
									bold: series.length > 1 && row.values[j] === best
								}))
							)}
						onpointerleave={hideTip}
					/>
				{/if}
			{/each}
		</svg>
	{/if}
</div>
