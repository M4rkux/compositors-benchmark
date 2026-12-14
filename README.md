# Compositors benchmark: CS2 on Linux

Counter-Strike 2 performance under three Wayland compositors (KDE Plasma, COSMIC and Umbriel) on the same machine and settings, measured with CS2's built-in VProf performance report.

**View the results:** https://m4rkux.github.io/compositors-benchmark/

## Layout

```
index.html              the page (plain HTML + SVG, no dependencies)
data.js                 generated from results/ by build.py
build.py                parses the VProf reports
results/<map>/<compositor>[-N].txt   one VProf report per run (-2, -3 … = repeat runs)
img/                    in-game settings screenshots
```

## Adding a run

1. Run the benchmark map in CS2 and copy the `[VProf] -- Performance report --` block from the console.
2. Save it as `results/<map>/<compositor>.txt`, or `<compositor>-2.txt` for a repeat run.
3. Run `python3 build.py` and open `index.html`.

New compositors go in `COMPOSITORS` in `build.py`, and map display names go in `MAPS`.

## How results are combined

Repeat runs on the same map are averaged first. The map results are then averaged so that each map counts equally. A scope missing from some reports is averaged over the reports that include it.
