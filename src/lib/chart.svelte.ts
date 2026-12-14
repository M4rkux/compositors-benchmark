export const color = (id: string) => `var(--s-${id})`;

export function niceMax(v: number) {
	const p = Math.pow(10, Math.floor(Math.log10(v)));
	for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
	return v;
}

export function ticks(max: number, maxTicks = 6) {
	const p = Math.pow(10, Math.floor(Math.log10(max)));
	let step = p;
	if (max / step < 3) step = p / 2;
	if (max / step < 3) step = p / 4;
	while (max / step > maxTicks) step *= 2;
	const out: number[] = [];
	for (let v = 0; v <= max + 1e-9; v += step) out.push(+v.toFixed(6));
	return out;
}

/** Horizontal bar: square at the baseline, 4px rounded data end. */
export function barPath(x0: number, y: number, w: number, h: number) {
	w = Math.max(w, 1);
	const r = Math.min(4, w, h / 2);
	return `M${x0},${y} h${w - r} a${r},${r} 0 0 1 ${r},${r} v${h - 2 * r} a${r},${r} 0 0 1 ${-r},${r} h${-(w - r)} z`;
}

export interface TipRow {
	id?: string;
	label: string;
	value: string;
	bold?: boolean;
}

export const tip = $state({ show: false, x: 0, y: 0, title: '', desc: '', rows: [] as TipRow[] });

export function showTip(e: PointerEvent | MouseEvent, title: string, desc: string, rows: TipRow[]) {
	Object.assign(tip, { show: true, x: e.clientX, y: e.clientY, title, desc, rows });
}
export function hideTip() {
	tip.show = false;
}
