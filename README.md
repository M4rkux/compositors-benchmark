# Compositors benchmark: CS2 on Linux

Counter-Strike 2 performance under five Wayland compositors (KDE Plasma, COSMIC, Umbriel, niri and GNOME) on the same machine and settings, measured with CS2's built-in VProf performance report. The page is available in Portuguese (default) and English: it follows the browser language, and the PT/EN switch remembers your choice.

**View the results:** https://m4rkux.github.io/compositors-benchmark/

Built with SvelteKit as a fully static site. The charts are plain SVG, with no chart libraries.

## Develop

```sh
npm install
npm run dev       # http://localhost:5173
npm run build     # static site in build/
npm run preview   # http://localhost:4173/compositors-benchmark/
npm run check     # type-check
```

Pushing to `main` builds the site and deploys it with GitHub Actions (`.github/workflows/deploy.yml`).

## Layout

```
results/<map>/<compositor>[-N].txt   one VProf report per run (-2, -3 … = repeat runs)
src/lib/data.ts                      parses every report at build time
src/lib/stats.ts                     combines runs and maps
src/lib/i18n.svelte.ts               Portuguese and English text
src/lib/components/                  bar charts and tooltip
src/routes/+page.svelte              the page
static/img/                          in-game settings screenshots
```

## Adding a run

1. Run the benchmark map in CS2 and copy the `[VProf] -- Performance report --` block from the console.
2. Save it as `results/<map>/<compositor>.txt`, or `<compositor>-2.txt` for a repeat run.
3. Run `npm run dev` to see it.

New compositors go in `COMPOSITORS` in `src/lib/data.ts`, and map display names go in `MAP_LABELS` in the same file. The written summary and verdict are in `src/lib/i18n.svelte.ts`, so update them when the results change.

## How results are combined

Repeat runs on the same map are averaged first. The map results are then averaged so that each map counts equally. A scope missing from some reports (Mirage has no Server Animation or UserCommands) is averaged over the reports that include it.
