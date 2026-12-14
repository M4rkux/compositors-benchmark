import { RUNS, type Compositor, type ScopeStats } from './data';

export interface Result extends Compositor {
	fps_avg: number;
	fps_p1: number;
	scopes: Record<string, ScopeStats>;
	nRuns: number;
	nMaps: number;
	frames: number;
	seconds: number;
	excluded: number;
}

type Stats = Pick<Result, 'fps_avg' | 'fps_p1' | 'scopes'>;

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/**
 * Mean of every stat over a list of results. A scope missing from some reports
 * (Mirage has no Server Animation / UserCommands) is averaged over the ones that have it.
 */
function combine(list: Stats[]): Stats {
	const scopes: Record<string, ScopeStats> = {};
	for (const k of new Set(list.flatMap((o) => Object.keys(o.scopes)))) {
		const have = list.filter((o) => o.scopes[k]);
		scopes[k] = Object.fromEntries(
			Object.keys(have[0].scopes[k]).map((f) => [f, mean(have.map((o) => o.scopes[k][f as keyof ScopeStats]))])
		) as unknown as ScopeStats;
	}
	return { fps_avg: mean(list.map((o) => o.fps_avg)), fps_p1: mean(list.map((o) => o.fps_p1)), scopes };
}

/** One compositor over some maps: average repeat runs per map, then average the maps equally. */
export function aggregate(comp: Compositor, mapIds: string[]): Result | null {
	const runs = RUNS.filter((r) => r.comp === comp.id && mapIds.includes(r.map));
	if (!runs.length) return null;
	const perMap = mapIds.map((m) => runs.filter((r) => r.map === m)).filter((rs) => rs.length).map(combine);
	return {
		...comp,
		...combine(perMap),
		nRuns: runs.length,
		nMaps: perMap.length,
		frames: sum(runs.map((r) => r.frames)),
		seconds: sum(runs.map((r) => r.seconds)),
		excluded: sum(runs.map((r) => r.excluded))
	};
}
