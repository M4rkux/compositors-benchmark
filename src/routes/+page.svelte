<script lang="ts">
	import { asset } from '$app/paths';
	import { COMPOSITORS, MAPS, RUNS } from '#lib/data.ts';
	import { aggregate, type Result } from '#lib/stats.ts';
	import { color } from '#lib/chart.svelte.ts';
	import {
		i18n, LANGS, setLang, t, fmt, fmtInt, fmtPct, scopeText, RENDER_SCOPES, LOGIC_SCOPES, type Key
	} from '#lib/i18n.svelte.ts';
	import HBars from '#lib/components/HBars.svelte';
	import GroupedBars from '#lib/components/GroupedBars.svelte';
	import Tooltip from '#lib/components/Tooltip.svelte';

	const REPO = 'https://github.com/M4rkux/compositors-benchmark';

	// ---- Filters ----
	let visible = $state(COMPOSITORS.map((c) => c.id));
	let visMaps = $state(MAPS.map((m) => m.id));
	function toggle(list: string[], id: string) {
		if (list.includes(id)) return list.length === 1 ? list : list.filter((x) => x !== id);
		return [...list, id];
	}

	const comps = $derived(COMPOSITORS.filter((c) => visible.includes(c.id)));
	const selMaps = $derived(MAPS.filter((m) => visMaps.includes(m.id)));
	const results = $derived(
		comps.map((c) => aggregate(c, selMaps.map((m) => m.id))).filter((r): r is Result => !!r)
	);
	const rows = (get: (r: Result) => number) => results.map((r) => ({ id: r.id, label: r.label, value: get(r) }));
	const ft = (r: Result) => r.scopes.FrameTotal;

	// ---- Tiles ----
	const bestAvg = $derived(Math.max(...results.map((r) => r.fps_avg)));
	const bestP1 = $derived(Math.max(...results.map((r) => r.fps_p1)));
	const rel = (v: number, b: number) => (v === b ? t('best') : fmtPct((v / b - 1) * 100));

	// ---- Scope breakdown ----
	let scopeStat = $state<'all_avg' | 'all_p99'>('all_avg');
	const scopeRow = (k: string) => ({
		label: scopeText(k)[0],
		desc: scopeText(k)[1],
		values: results.map((r) => r.scopes[k][scopeStat])
	});
	const hasScope = (k: string) => results.every((r) => r.scopes[k]);

	// ---- Conclusion ----
	const CATS: [Key, (r: Result) => number, boolean, number, string][] = [
		['catAvgFps', (r) => r.fps_avg, true, 1, 'FPS'],
		['catP1', (r) => r.fps_p1, true, 1, 'FPS'],
		['catFtAvg', (r) => ft(r).all_avg, false, 2, 'ms'],
		['catP99', (r) => ft(r).all_p99, false, 2, 'ms'],
		['catSpikes', (r) => ft(r).max_all_p95, false, 2, 'ms'],
		['catPresent', (r) => r.scopes.Present_RenderDevice.all_avg, false, 2, 'ms']
	];
	const wins = $derived(
		CATS.map(([key, get, hi, digits, unit]) => {
			const sorted = [...results].sort((a, b) => (hi ? get(b) - get(a) : get(a) - get(b)));
			const top = get(sorted[0]);
			const tied = sorted.filter((r) => Math.abs(get(r) / top - 1) < 0.01);
			const rest = sorted.filter((r) => !tied.includes(r));
			return { key, get, digits, unit, top, tied, rest };
		})
	);

	// ---- Raw data ----
	const runList = $derived(RUNS.filter((r) => visible.includes(r.comp) && visMaps.includes(r.map)));
	const scopeNames = $derived([...new Set(results.flatMap((r) => Object.keys(r.scopes)))]);
	const compLabel = (id: string) => COMPOSITORS.find((c) => c.id === id)!.label;
	const mapLabel = (id: string) => MAPS.find((m) => m.id === id)!.label;

	// ---- Static tables ----
	const HW: [Key, string | Key][] = [
		['cpu', 'cpuVal'],
		['gpu', 'NVIDIA GeForce RTX 3090 24 GB'],
		['gpuDriver', 'NVIDIA 620.85.02'],
		['ram', '32 GB'],
		['displays', 'displaysVal'],
		['os', 'CachyOS, kernel 7.3.8-1-cachyos'],
		['session', 'Wayland'],
		['launchOptions', 'none']
	];
	const GAME: [Key, string | Key][] = [
		['game', 'gameVal'],
		['resolution', '2560×1440, 16:9'],
		['displayMode', 'displayModeVal'],
		['vsync', 'off'],
		['reflex', 'on'],
		['maxFps', 'uncapped'],
		['contrast', 'on'],
		['aa', 'MSAA 4x'],
		['shadows', 'high'],
		['dynShadows', 'all'],
		['modelDetail', 'high'],
		['texFilter', 'aniso4'],
		['shaderDetail', 'high'],
		['particles', 'high'],
		['ao', 'medium'],
		['pom', 'on'],
		['hdr', 'quality'],
		['fsr', 'fsrOff']
	];
	// Values that are translation keys get translated; others are shown as-is.
	const val = (v: string) => {
		try {
			return t(v as Key) ?? v;
		} catch {
			return v;
		}
	};

	const NAV: [string, Key][] = [
		['fps', 'navFps'],
		['maps', 'navMaps'],
		['frametime', 'navFrametime'],
		['breakdown', 'navBreakdown'],
		['conclusion', 'navConclusion'],
		['system', 'navSystem'],
		['raw', 'navRaw']
	];
</script>

<header class="bar">
	<div class="bar-inner">
		<a class="brand" href="#top">{t('brand')}</a>
		<div class="filters">
			<div class="fgroup" role="group" aria-label={t('compositors')}>
				<span class="flabel">{t('compositors')}</span>
				{#each COMPOSITORS as c (c.id)}
					<button class="chip" aria-pressed={visible.includes(c.id)} onclick={() => (visible = toggle(visible, c.id))}>
						<i class="sw" style:background={color(c.id)}></i>{c.label}
					</button>
				{/each}
			</div>
			<div class="fgroup" role="group" aria-label={t('maps')}>
				<span class="flabel">{t('maps')}</span>
				{#each MAPS as m (m.id)}
					<button class="chip" aria-pressed={visMaps.includes(m.id)} onclick={() => (visMaps = toggle(visMaps, m.id))}>
						{m.label}
					</button>
				{/each}
			</div>
		</div>
		<div class="lang" role="group" aria-label={t('language')}>
			{#each LANGS as l (l.id)}
				<button aria-pressed={i18n.lang === l.id} title={l.name} onclick={() => setLang(l.id)}>{l.label}</button>
			{/each}
		</div>
	</div>
	<nav class="nav">
		{#each NAV as [id, key] (id)}
			<a href="#{id}">{t(key)}</a>
		{/each}
	</nav>
</header>

<main id="top">
	<section class="hero">
		<p class="eyebrow">Counter-Strike 2 · Linux · Wayland</p>
		<h1>{t('h1')}</h1>
		<p class="lede">{t('lede')}</p>
		<p class="method">{t('method')}</p>

		<div class="summary">
			<h2>{t('summary')}</h2>
			<ul>
				<li><i class="sw" style:background={color('umbriel')}></i><span>{@html t('summary1')}</span></li>
				<li><i class="dot"></i><span>{@html t('summary2')}</span></li>
				<li><i class="sw" style:background={color('kde')}></i><span>{@html t('summary3')}</span></li>
			</ul>
		</div>
	</section>

	<div class="tiles">
		{#each results as r (r.id)}
			<article class="card tile" class:winner={results.length > 1 && r.fps_p1 === bestP1}>
				<div class="tname"><i class="sw" style:background={color(r.id)}></i>{r.label}</div>
				<div class="tver">{r.version}</div>
				<div class="hero-num">{fmt(r.fps_avg)}<small>{t('avgFps')}</small></div>
				<dl>
					{#if results.length > 1}
						<dt>{t('vsBest')}</dt>
						<dd>{rel(r.fps_avg, bestAvg)}</dd>
					{/if}
					<dt>{t('p1Fps')}</dt>
					<dd>
						{fmt(r.fps_p1)}
						{#if results.length > 1}<span class="soft">({rel(r.fps_p1, bestP1)})</span>{/if}
					</dd>
					<dt>{t('ftAvgP99')}</dt>
					<dd>{fmt(ft(r).all_avg, 2)} / {fmt(ft(r).all_p99, 2)} ms</dd>
					<dt>{t('runsDuration')}</dt>
					<dd>{r.nRuns} · {fmtInt(r.seconds)} s</dd>
				</dl>
			</article>
		{/each}
	</div>

	<section id="fps">
		<h2>{t('fpsTitle')} <span class="better">{t('higher')}</span></h2>
		<p class="sub">{t('fpsSub')}</p>
		<div class="grid2">
			<div class="card"><h3>{t('avgFpsTitle')}</h3><HBars rows={rows((r) => r.fps_avg)} unit="FPS" title={t('avgFpsTitle')} /></div>
			<div class="card"><h3>{t('p1Title')}</h3><HBars rows={rows((r) => r.fps_p1)} unit="FPS" title={t('p1Title')} /></div>
		</div>
	</section>

	<section id="maps">
		<h2>{t('perMapTitle')} <span class="better">{t('higher')}</span></h2>
		<p class="sub">{t('perMapSub')}</p>
		<div class="card">
			<div class="legend">
				{#each comps as c (c.id)}<span><i class="sw" style:background={color(c.id)}></i>{c.label}</span>{/each}
			</div>
			<GroupedBars
				series={comps}
				unit="FPS"
				digits={1}
				higherBetter
				groups={[
					{ title: t('avgFpsTitle'), rows: selMaps.map((m) => ({ label: m.label, desc: `${t('avgFpsTitle')} · ${m.label}`, values: comps.map((c) => aggregate(c, [m.id])?.fps_avg ?? 0) })) },
					{ title: t('p1Title'), rows: selMaps.map((m) => ({ label: m.label, desc: `${t('p1Title')} · ${m.label}`, values: comps.map((c) => aggregate(c, [m.id])?.fps_p1 ?? 0) })) }
				]}
			/>
		</div>
	</section>

	<section id="frametime">
		<h2>{t('frameTimeTitle')} <span class="better">{t('lower')}</span></h2>
		<p class="sub">{t('frameTimeSub')}</p>
		<div class="grid2">
			<div class="card"><h3>{t('ftAvgTitle')}</h3><HBars rows={rows((r) => ft(r).all_avg)} unit="ms" digits={2} higherBetter={false} title={t('ftAvgTitle')} /></div>
			<div class="card"><h3>{t('ftP99Title')}</h3><HBars rows={rows((r) => ft(r).all_p99)} unit="ms" digits={2} higherBetter={false} title={t('ftP99Title')} /></div>
		</div>

		<h3 class="h3sec">{t('spikesTitle')} <span class="better">{t('lower')}</span></h3>
		<p class="sub">{t('spikesSub')}</p>
		<div class="card">
			<div class="legend">
				{#each results as r (r.id)}<span><i class="sw" style:background={color(r.id)}></i>{r.label}</span>{/each}
			</div>
			<GroupedBars
				series={results}
				unit="ms"
				groups={[{ rows: [
					{ label: t('typical'), desc: t('typicalDesc'), values: results.map((r) => ft(r).max_all_p50) },
					{ label: t('worst'), desc: t('worstDesc'), values: results.map((r) => ft(r).max_all_p95) }
				] }]}
			/>
		</div>
	</section>

	<section id="breakdown">
		<h2>{t('breakdownTitle')} <span class="better">{t('lower')}</span></h2>
		<p class="sub">{@html t('breakdownSub')}</p>
		<div class="card">
			<div class="toolbar">
				<div class="legend">
					{#each results as r (r.id)}<span><i class="sw" style:background={color(r.id)}></i>{r.label}</span>{/each}
				</div>
				<div class="seg" role="group">
					<button aria-pressed={scopeStat === 'all_avg'} onclick={() => (scopeStat = 'all_avg')}>{t('statAvg')}</button>
					<button aria-pressed={scopeStat === 'all_p99'} onclick={() => (scopeStat = 'all_p99')}>{t('statP99')}</button>
				</div>
			</div>
			<GroupedBars
				series={results}
				unit="ms"
				groups={[
					{ title: t('groupRender'), rows: RENDER_SCOPES.filter(hasScope).map(scopeRow) },
					{ title: t('groupLogic'), rows: LOGIC_SCOPES.filter(hasScope).map(scopeRow) }
				]}
			/>
			<dl class="glossary">
				{#each [...RENDER_SCOPES, ...LOGIC_SCOPES] as k (k)}
					<dt>{scopeText(k)[0]}</dt>
					<dd>{scopeText(k)[1]} <code>{k}</code></dd>
				{/each}
			</dl>
			<p class="note">{@html t('notShown')}</p>
		</div>
	</section>

	<section id="conclusion">
		<h2>{t('conclusionTitle')}</h2>
		<p class="sub">{t('conclusionSub')}</p>
		{#if results.length < 2}
			<p class="empty">{t('pickTwo')}</p>
		{:else}
			<div class="wins">
				{#each wins as w (w.key)}
					<div class="card win">
						<div class="cat">{t(w.key)}</div>
						<div class="who">
							{#each w.tied as r, i (r.id)}
								{#if i > 0}<span class="amp">&amp;</span>{/if}
								<span class="name"><i class="sw" style:background={color(r.id)}></i>{r.label}</span>
							{/each}
							{#if w.tied.length > 1}<span class="tie">{t('tie')}</span>{/if}
						</div>
						<div class="wval">{w.tied.map((r) => `${fmt(w.get(r), w.digits)} ${w.unit}`).join(' / ')}</div>
						{#if w.rest.length}
							<div class="rest">
								{#each w.rest as r (r.id)}
									<span>{r.label} {fmt(w.get(r), w.digits)} {w.unit} ({fmtPct((w.get(r) / w.top - 1) * 100)})</span>
								{/each}
							</div>
						{/if}
					</div>
				{/each}
			</div>
		{/if}
		<div class="card verdict">
			<h3>{t('verdict')}</h3>
			<p>{@html t('verdict1')}</p>
			<p>{@html t('verdict2')}</p>
			<p>{@html t('verdict3')}</p>
			<p>{@html t('verdict4')}</p>
			<p class="note">{t('limits')}</p>
		</div>
	</section>

	<section id="system">
		<h2>{t('systemTitle')}</h2>
		<div class="grid2">
			<div class="card">
				<h3>{t('hwTitle')}</h3>
				<dl class="spec">
					{#each HW as [k, v] (k)}
						<dt>{t(k)}</dt>
						<dd>{val(v)}</dd>
					{/each}
					<dt>{t('compositorsRow')}</dt>
					<dd>{#each COMPOSITORS as c (c.id)}<div>{c.label}: {c.version}</div>{/each}</dd>
					<dt>{t('maps')}</dt>
					<dd>{MAPS.map((m) => m.label).join(', ')}</dd>
				</dl>
			</div>
			<div class="card">
				<h3>{t('gameSettings')}</h3>
				<dl class="spec">
					{#each GAME as [k, v] (k)}
						<dt>{t(k)}</dt>
						<dd>{val(v)}</dd>
					{/each}
				</dl>
			</div>
		</div>
		<div class="shots">
			<figure>
				<img src={asset('img/settings-video-advanced.png')} alt={t('shotVideo')} loading="lazy" />
				<figcaption>{t('shotVideo')}</figcaption>
			</figure>
			<figure>
				<img src={asset('img/settings-frame-pacing.png')} alt={t('shotPacing')} loading="lazy" />
				<figcaption>{t('shotPacing')}</figcaption>
			</figure>
		</div>
	</section>

	<section id="raw">
		<h2>{t('rawTitle')}</h2>
		<div class="card raw">
			<details open>
				<summary>{t('everyRun')}</summary>
				<div class="tablewrap">
					<table>
						<thead>
							<tr><th>{t('file')}</th><th>{t('compositor')}</th><th>{t('map')}</th><th>{t('avgFpsTitle')}</th><th>{t('p1Title')}</th><th>{t('ftAvgP99ms')}</th><th>{t('frames')}</th><th>{t('seconds')}</th></tr>
						</thead>
						<tbody>
							{#each runList as r (r.file)}
								<tr>
									<td><code>{r.file}</code></td>
									<td><i class="sw" style:background={color(r.comp)}></i> {compLabel(r.comp)}</td>
									<td>{mapLabel(r.map)}</td>
									<td>{fmt(r.fps_avg)}</td>
									<td>{fmt(r.fps_p1)}</td>
									<td>{fmt(r.scopes.FrameTotal.all_avg, 2)} / {fmt(r.scopes.FrameTotal.all_p99, 2)}</td>
									<td>{fmtInt(r.frames)}</td>
									<td>{r.seconds}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</details>
			<details>
				<summary>{t('combinedSummary')}</summary>
				<div class="tablewrap">
					<table>
						<thead><tr><th></th>{#each results as r (r.id)}<th>{r.label}</th>{/each}</tr></thead>
						<tbody>
							{#each [
								[t('avgFpsTitle'), (r: Result) => fmt(r.fps_avg)],
								[t('p1Title'), (r: Result) => fmt(r.fps_p1)],
								[t('ftAvgP99ms'), (r: Result) => `${fmt(ft(r).all_avg, 2)} / ${fmt(ft(r).all_p99, 2)}`],
								[t('worstPerSecond'), (r: Result) => `${fmt(ft(r).max_all_p50, 2)} / ${fmt(ft(r).max_all_p95, 2)}`],
								[t('runs'), (r: Result) => String(r.nRuns)],
								[t('framesAnalysed'), (r: Result) => fmtInt(r.frames)],
								[t('framesExcluded'), (r: Result) => fmtInt(r.excluded)],
								[t('durationS'), (r: Result) => fmtInt(r.seconds)]
							] as [string, (r: Result) => string][] as [name, f] (name)}
								<tr><td>{name}</td>{#each results as r (r.id)}<td>{f(r)}</td>{/each}</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</details>
			<details>
				<summary>{t('perScope')}</summary>
				<div class="tablewrap">
					<table>
						<thead>
							<tr><th>{t('scope')}</th>{#each results as r (r.id)}<th colspan="2">{r.label}</th>{/each}</tr>
							<tr><th></th>{#each results as r (r.id)}<th>{t('avg')}</th><th>P99</th>{/each}</tr>
						</thead>
						<tbody>
							{#each scopeNames as n (n)}
								<tr>
									<td>{n}</td>
									{#each results as r (r.id)}
										<td>{r.scopes[n] ? fmt(r.scopes[n].all_avg, 2) : '–'}</td>
										<td>{r.scopes[n] ? fmt(r.scopes[n].all_p99, 2) : '–'}</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</details>
		</div>
		<p class="note">{@html t('rawNote')}</p>
	</section>

	<footer>
		<span>{t('footer')}</span>
		<a href={REPO}>{t('source')} ↗</a>
	</footer>
</main>

<Tooltip />

<style>
	/* Header */
	.bar {
		position: sticky;
		top: 0;
		z-index: 20;
		background: color-mix(in srgb, var(--surface-0) 86%, transparent);
		backdrop-filter: blur(12px);
		border-bottom: 1px solid var(--border);
	}
	.bar-inner,
	.nav {
		max-width: 1120px;
		margin: 0 auto;
		padding: 0 24px;
	}
	.bar-inner {
		display: flex;
		align-items: center;
		gap: 16px;
		padding-top: 10px;
		padding-bottom: 8px;
	}
	.brand {
		font-weight: 700;
		text-decoration: none;
		white-space: nowrap;
		font-size: 15px;
	}
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 18px;
		flex: 1;
		justify-content: center;
	}
	.fgroup {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-wrap: wrap;
	}
	.flabel {
		font-size: 12px;
		color: var(--text-tertiary);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		margin-right: 2px;
	}
	.chip {
		font: inherit;
		font-size: 13.5px;
		display: inline-flex;
		align-items: center;
		gap: 7px;
		cursor: pointer;
		padding: 4px 12px;
		border-radius: 999px;
		border: 1px solid var(--border);
		background: var(--surface-1);
		color: var(--text-primary);
		transition: background 0.15s, color 0.15s;
	}
	.chip[aria-pressed='false'] {
		background: transparent;
		color: var(--text-tertiary);
		text-decoration: line-through;
		text-decoration-color: var(--border);
	}
	.chip[aria-pressed='false'] .sw {
		background: transparent !important;
		outline: 1.5px solid var(--text-tertiary);
		outline-offset: -1.5px;
	}
	.lang {
		display: inline-flex;
		border: 1px solid var(--border);
		border-radius: 999px;
		padding: 2px;
		background: var(--surface-1);
	}
	.lang button {
		font: inherit;
		font-size: 12.5px;
		font-weight: 600;
		border: 0;
		background: transparent;
		color: var(--text-tertiary);
		padding: 3px 10px;
		border-radius: 999px;
		cursor: pointer;
	}
	.lang button[aria-pressed='true'] {
		background: var(--text-primary);
		color: var(--surface-1);
	}
	.nav {
		display: flex;
		gap: 4px;
		overflow-x: auto;
		scrollbar-width: none;
		padding-bottom: 6px;
	}
	.nav a {
		font-size: 13px;
		color: var(--text-secondary);
		text-decoration: none;
		padding: 3px 10px;
		border-radius: 8px;
		white-space: nowrap;
	}
	.nav a:hover {
		background: var(--grid);
		color: var(--text-primary);
	}

	/* Layout */
	main {
		max-width: 1120px;
		margin: 0 auto;
		padding: 40px 24px 80px;
	}
	section {
		margin-top: 72px;
	}
	.hero {
		margin-top: 8px;
	}
	.eyebrow {
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-tertiary);
		margin: 0 0 10px;
	}
	h1 {
		font-size: clamp(28px, 4.2vw, 44px);
		line-height: 1.12;
		letter-spacing: -0.025em;
		margin: 0 0 16px;
		max-width: 22ch;
	}
	h2 {
		font-size: 24px;
		letter-spacing: -0.015em;
		margin: 0 0 6px;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 10px;
	}
	h3 {
		font-size: 15px;
		margin: 0 0 12px;
	}
	.h3sec {
		font-size: 18px;
		margin: 40px 0 6px;
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.lede {
		font-size: 18px;
		color: var(--text-secondary);
		max-width: 68ch;
		margin: 0 0 10px;
	}
	.method {
		font-size: 14.5px;
		color: var(--text-tertiary);
		max-width: 75ch;
		margin: 0;
	}
	.sub {
		color: var(--text-secondary);
		max-width: 78ch;
		margin: 0 0 20px;
	}
	.better {
		font-size: 12px;
		font-weight: 550;
		letter-spacing: 0;
		color: var(--text-secondary);
		border: 1px solid var(--border);
		background: var(--surface-1);
		border-radius: 999px;
		padding: 1px 10px;
	}
	.note {
		font-size: 14px;
		color: var(--text-secondary);
		max-width: 85ch;
	}
	.soft {
		color: var(--text-tertiary);
	}
	.card {
		background: var(--surface-1);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 22px 24px;
		box-shadow: var(--shadow);
		min-width: 0;
	}
	.grid2 {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr));
		gap: 18px;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 18px;
		font-size: 14px;
		margin-bottom: 14px;
	}
	.legend span {
		display: inline-flex;
		align-items: center;
		gap: 7px;
	}
	.toolbar {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		margin-bottom: 8px;
	}
	.toolbar .legend {
		margin: 0;
	}
	.seg {
		display: inline-flex;
		border: 1px solid var(--border);
		border-radius: 10px;
		padding: 2px;
		background: var(--surface-2);
	}
	.seg button {
		font: inherit;
		font-size: 13.5px;
		padding: 4px 12px;
		border: 0;
		border-radius: 8px;
		background: transparent;
		color: var(--text-secondary);
		cursor: pointer;
	}
	.seg button[aria-pressed='true'] {
		background: var(--surface-1);
		color: var(--text-primary);
		font-weight: 600;
		box-shadow: var(--shadow);
	}

	/* Summary */
	.summary {
		margin-top: 28px;
		background: var(--surface-1);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 20px 24px;
		box-shadow: var(--shadow);
		max-width: 820px;
	}
	.summary h2 {
		font-size: 13px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-tertiary);
		margin-bottom: 10px;
	}
	.summary ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 8px;
	}
	.summary li {
		display: flex;
		gap: 12px;
		align-items: baseline;
		font-size: 16px;
	}
	.summary .sw,
	.summary .dot {
		transform: translateY(1px);
	}
	.dot {
		width: 10px;
		height: 10px;
		border-radius: 3px;
		flex: none;
		background: var(--text-tertiary);
	}

	/* Tiles */
	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
		gap: 18px;
		margin-top: 36px;
	}
	.tile.winner {
		border-color: color-mix(in srgb, var(--s-umbriel) 55%, var(--border));
	}
	.tname {
		display: flex;
		align-items: center;
		gap: 8px;
		font-weight: 650;
		font-size: 16px;
	}
	.tver {
		color: var(--text-tertiary);
		font-size: 12.5px;
		margin: 2px 0 14px;
	}
	.hero-num {
		font-size: 44px;
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 1;
		font-variant-numeric: tabular-nums;
		display: flex;
		align-items: baseline;
		gap: 8px;
	}
	.hero-num small {
		font-size: 14px;
		font-weight: 500;
		letter-spacing: 0;
		color: var(--text-secondary);
	}
	.tile dl {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 6px 12px;
		margin: 18px 0 0;
		padding-top: 14px;
		border-top: 1px solid var(--grid);
		font-size: 14px;
	}
	.tile dt {
		color: var(--text-secondary);
	}
	.tile dd {
		margin: 0;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}

	/* Glossary */
	.glossary {
		display: grid;
		grid-template-columns: minmax(160px, max-content) 1fr;
		gap: 6px 18px;
		font-size: 14px;
		margin: 24px 0 0;
		padding-top: 18px;
		border-top: 1px solid var(--grid);
	}
	.glossary dt {
		font-weight: 550;
	}
	.glossary dd {
		margin: 0;
		color: var(--text-secondary);
	}
	.glossary code {
		font-size: 11.5px;
		color: var(--text-tertiary);
	}

	/* Conclusion */
	.wins {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
		gap: 14px;
	}
	.win {
		padding: 18px 20px;
	}
	.win .cat {
		font-size: 12px;
		font-weight: 600;
		color: var(--text-tertiary);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
	.who {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
		margin: 8px 0 2px;
	}
	.who .name {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-size: 20px;
		font-weight: 700;
		letter-spacing: -0.01em;
	}
	.amp {
		color: var(--text-tertiary);
	}
	.tie {
		font-size: 12px;
		color: var(--text-secondary);
		border: 1px solid var(--border);
		border-radius: 999px;
		padding: 0 8px;
	}
	.wval {
		font-size: 14px;
		font-variant-numeric: tabular-nums;
	}
	.rest {
		display: grid;
		font-size: 13px;
		color: var(--text-secondary);
		margin-top: 8px;
		font-variant-numeric: tabular-nums;
	}
	.verdict {
		margin-top: 18px;
	}
	.verdict h3 {
		font-size: 18px;
	}
	.verdict p {
		margin: 0 0 12px;
		max-width: 80ch;
		font-size: 16px;
	}
	.verdict p:last-child {
		margin-bottom: 0;
	}

	/* System */
	.spec {
		display: grid;
		grid-template-columns: minmax(130px, 42%) 1fr;
		margin: 0;
		font-size: 14px;
	}
	.spec dt,
	.spec dd {
		padding: 8px 0;
		border-bottom: 1px solid var(--grid);
		margin: 0;
	}
	.spec dt {
		color: var(--text-secondary);
		padding-right: 12px;
	}
	.shots {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr));
		gap: 18px;
		margin-top: 18px;
	}
	figure {
		margin: 0;
	}
	.shots img {
		width: 100%;
		display: block;
		border-radius: var(--radius);
		border: 1px solid var(--border);
	}
	figcaption {
		font-size: 13px;
		color: var(--text-secondary);
		margin-top: 6px;
	}

	/* Raw tables */
	.raw details + details {
		margin-top: 14px;
		padding-top: 14px;
		border-top: 1px solid var(--grid);
	}
	summary {
		cursor: pointer;
		font-weight: 650;
	}
	.tablewrap {
		overflow-x: auto;
		margin-top: 10px;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 14px;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	th,
	td {
		padding: 7px 10px;
		border-bottom: 1px solid var(--grid);
		text-align: right;
	}
	th:first-child,
	td:first-child {
		text-align: left;
	}
	th {
		color: var(--text-secondary);
		font-weight: 550;
		font-size: 13px;
	}
	tbody tr:hover td {
		background: var(--surface-2);
	}
	td .sw {
		margin-right: 4px;
	}

	footer {
		margin-top: 72px;
		padding-top: 20px;
		border-top: 1px solid var(--border);
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 10px;
		font-size: 13px;
		color: var(--text-secondary);
	}

	@media (max-width: 760px) {
		/* On phones the header is tall: let it scroll away instead of covering the charts. */
		.bar {
			position: static;
		}
		.bar-inner {
			flex-wrap: wrap;
		}
		.filters {
			order: 3;
			flex-basis: 100%;
			justify-content: flex-start;
		}
		.brand {
			flex: 1;
		}
		main {
			padding: 28px 16px 60px;
		}
		.bar-inner,
		.nav {
			padding-left: 16px;
			padding-right: 16px;
		}
		.card {
			padding: 18px 16px;
		}
		.glossary {
			grid-template-columns: 1fr;
		}
		.glossary dd {
			margin-bottom: 8px;
		}
		section {
			margin-top: 56px;
		}
	}
</style>
