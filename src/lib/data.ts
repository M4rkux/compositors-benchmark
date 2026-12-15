// Reads every CS2 VProf report under results/<map>/<compositor>[-N].txt at build time.

export interface ScopeStats {
	all_avg: number;
	all_p99: number;
	all_n: number;
	act_avg: number;
	act_p99: number;
	max_all_p50: number;
	max_all_p95: number;
	max_act_n: number;
	max_act_p50: number;
	max_act_p95: number;
}

export interface Run {
	comp: string;
	map: string;
	file: string;
	frames: number;
	seconds: number;
	excluded: number;
	fps_avg: number;
	fps_p1: number;
	scopes: Record<string, ScopeStats>;
}

export interface Compositor {
	id: string;
	label: string;
	version: string;
}

/** Fixed order = fixed color slot (kde blue, cosmic orange, umbriel aqua, niri violet, gnome pink). */
export const COMPOSITORS: Compositor[] = [
	{ id: 'kde', label: 'KDE Plasma', version: 'KWin 6.8.4' },
	{ id: 'cosmic', label: 'COSMIC', version: 'cosmic-comp 1.12.0' },
	{ id: 'umbriel', label: 'Umbriel', version: 'umbriel-git 0.1.0.r1718' },
	{ id: 'niri', label: 'niri', version: 'niri 26.04' },
	{ id: 'gnome', label: 'GNOME', version: 'GNOME Shell 51.2 (Mutter 51.2)' }
];

/** Map folder -> display name, in display order. Unknown folders show their folder name. */
const MAP_LABELS: Record<string, string> = { dust2: 'Dust II', ancient: 'Ancient', mirage: 'Mirage' };

const COLS: (keyof ScopeStats)[] = [
	'all_avg', 'all_p99', 'all_n', 'act_avg', 'act_p99',
	'max_all_p50', 'max_all_p95', 'max_act_n', 'max_act_p50', 'max_act_p95'
];

function parse(text: string, file: string): Omit<Run, 'comp' | 'map' | 'file'> {
	const summary = text.match(/Summary of (\d+) frames and (\d+) 1-second intervals\.\s+\((\d+) frames excluded/);
	const fps = text.match(/FPS: Avg=([\d.]+), P1=([\d.]+)/);
	if (!summary || !fps) throw new Error(`${file}: not a VProf performance report`);
	const scopes: Record<string, ScopeStats> = {};
	for (const raw of text.split('\n')) {
		const line = raw.replace(/^\[VProf\]/, '').trimEnd();
		const m = line.match(/^\s*(.+?)\s+((?:[\d.]+\s+){9}[\d.]+)$/);
		if (!m) continue;
		const nums = m[2].split(/\s+/).map(Number);
		scopes[m[1].trim()] = Object.fromEntries(COLS.map((c, i) => [c, nums[i]])) as unknown as ScopeStats;
	}
	return {
		frames: +summary[1], seconds: +summary[2], excluded: +summary[3],
		fps_avg: +fps[1], fps_p1: +fps[2], scopes
	};
}

const files = import.meta.glob('/results/*/*.txt', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export const RUNS: Run[] = Object.entries(files)
	.map(([path, text]) => {
		const [, map, name] = path.match(/\/results\/([^/]+)\/([^/]+)\.txt$/)!;
		const comp = name.replace(/-\d+$/, '');
		return { comp, map, file: `${map}/${name}.txt`, ...parse(text, path) };
	})
	.filter((r) => COMPOSITORS.some((c) => c.id === r.comp))
	.sort((a, b) => a.file.localeCompare(b.file));

const order = Object.keys(MAP_LABELS);
export const MAPS = [...new Set(RUNS.map((r) => r.map))]
	.sort((a, b) => ((order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99)) || a.localeCompare(b))
	.map((id) => ({ id, label: MAP_LABELS[id] ?? id }));
