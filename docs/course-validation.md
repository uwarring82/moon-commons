# How reliable is the ridge?

18 December 2026 · [First Signal](first-signal.md) · [Decision D-10](decisions.md) · [Source pixels](confidence.md) · [Reproduction data](checks/ray-audit.json)

**Use the course for a comparison in simulation. Keep adoption proposed.** A visitor at B can change the outcome by raising the antenna. At C the same raised antenna still fails. All five numerical descriptions below agree at both stops. A coherent change in the elevation of the ridge can erase the success at B. Nothing here establishes a radio link or an exact obstruction on the Moon.

## From stereo images to a game

The [LROC Apollo 11 survey](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11) was acquired in 2011. The practice clock selects 1969 lighting. The vehicle, stop locations and relay are inventions. Heights come from [Moon Twin at fe359da](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/data/terrain/grids.json). East and north are in metres from Eagle. All rover positions are 120 m north. The relay is 84 m east and 132 m north with its tip 3 m above ground.

We reproduced **66,049 of 66,049** heights from the native elevation raster and registered its [confidence product](https://data.lroc.im-ldi.com/lroc/view_rdr_product/NAC_DTM_APOLLO11_CONF) through both interpolation stages. At the endpoints and all six nominal bilinear minima every contributing local source pixel has a successful stereo correlation. All four native pixels behind the shared Eagle zero are flagged suspicious. That common offset cancels before rounding. Each corridor also crosses pixels flagged suspicious. At C with the short mast one such pixel contributes to the first intersection. See the [registration checks, counts and negative controls](confidence.md). Reproducing a derived grid verifies its construction. The survey is still one measurement source.

## Which surface does the line meet?

The signed clearance is the smallest vertical gap along the ray. A positive gap gives a simulated reply. The **first hit** is where the outgoing line first enters the ground. The **minimum** can be much further along, inside the ridge. At B with the short mast they are about 13.6 and 30.0 m east of the rover respectively. The line trends north, away from the driving track.

| Stop, west of Eagle | Tip (m) | Trial 01 sampled (m) | Continuous bilinear (m) | SW–NE triangles (m) | NW–SE triangles (m) | Moon Twin mesh (m) | First hit, bilinear (m east of rover) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A · 180 m | 1.5 | +1.5037 | +1.5000 | +1.5000 | +1.5000 | +1.5000 | — |
| A · 180 m | 3.5 | +2.3921 | +2.3921 | +2.3921 | +2.3917 | +2.3921 | — |
| B · 210 m | 1.5 | −0.9164 | −0.9164 | −0.9164 | −0.9164 | −0.9164 | 13.6 |
| B · 210 m | 3.5 | +0.8791 | +0.8791 | +0.8749 | +0.8791 | +0.8760 | — |
| C · 236 m | 1.5 | −4.4809 | −4.4809 | −4.4809 | −4.4811 | −4.4809 | 7.4 |
| C · 236 m | 3.5 | −2.8157 | −2.8157 | −2.8157 | −2.8157 | −2.8157 | 20.8 |

Extra digits expose numerical differences only. [Trial 01](../first-signal/MODEL.md) samples the interior at about 1 m intervals. The continuous check partitions at every cell edge and, for triangles, every relevant diagonal. For fractional distance t, horizontal range D and radius R = 1,737,400 m, subtract D²t(1−t)/(2R) from the tip-to-tip height above the interpolated ground. The gap is quadratic on each interval. Check both ends and any interior minimum, then bracket the earliest zero. The closed interval includes the limiting tip clearance at A.

The [separate JavaScript check](checks/moon-twin-rays.mjs) calls the pinned [Moon Twin terrain implementation](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/explorer/terrain.js). The base triangles include extra regional grid lines, float32 vertex heights and curvature. Test their linear pieces directly, with no second curvature correction. Decorative rocks, the illustrated skyline and individual soil grains have no role in this calculation.

**Four discrepancies near grazing.** On a 1 cm driving grid, 11,202 comparisons include four clear sampled paths that the continuous methods and Moon Twin mesh block. They occur at 201.48, 201.49 and 201.50 m west with the short mast and 217.62 m with the tall one. The maximum absolute clearance difference between mesh and sampled calculation is under 0.004 m. The [original lookup test](../first-signal/derive.py) compares browser interpolation to that same sampled rule, so its perfect sign agreement is compatible with this result. The 1 cm scan refines the numerical comparison. Survey spacing stays 2 m.

## Which errors matter?

For an additive terrain error field e, the change in gap at each t is (1−t)e(rover) + t e(relay) − e(point). A shared vertical offset or planar tilt cancels when both antennas follow the ground. A local height error may move the minimum or the first hit. Recompute the full path after every change.

| Deterministic check | Outcome on this grid |
| --- | --- |
| Shift both endpoints together in east and north from −2 to +2 m in 0.5 m steps, maintaining their heights above the terrain | All 81 placements per path retain the six signs. Smallest absolute margin is 0.602 m at B with the high mast. |
| Shift every native code 3 elevation by −1 or +1 m before regridding | All six signs survive. The low mast's first hit at C can move about 2.35 m along the path. |
| Add a smooth ridge across all northings at grid posts, with height in metres ±exp(−0.5((east + 180)/8)²) | A and C keep their signs. At B, +1 m peak changes the tall mast from +0.879 to −0.120 m. A −1 m peak leaves the short mast blocked by 0.385 m. |

These are counterexamples and stress tests. The amplitudes and 8 m width parameter are choices. They give no occurrence rates. The LROC [relative linear error](https://data.lroc.im-ldi.com/lroc/view_rdr/SHAPEFILE_NAC_DTMS) of 0.77 m at 90% confidence describes survey precision. Neither this statistic nor the 1.81 m RMS mismatch to LOLA gives independent per-post noise or a confidence interval on the minimum. The [stereo methods paper](https://doi.org/10.1016/j.icarus.2016.05.012) describes the product family.

Before a stronger site claim, seek independently constrained heights and spatial error structure around the rim, inspect possible stereo seams, resolve sub-grid obstacles and agree on a keep-clear distance from historic equipment. A real link would also require frequency, antenna response, diffraction, power and receiver assumptions. Visitor discovery and accessibility require trials with people. D-09, D-10 and D-11 remain proposed.

## Reproduce the comparison

Use Python 3.12 with NumPy 2.3.5 and Node 24, from the repository root with Moon Twin at the revision above. The [audit](checks/ray-audit.py) checks hashes of the grids, metadata and mesh code. CI reruns the geometry and local tests. The separate [PDS replay](confidence.md) needs the original images.

```sh
grid=../moon-twin/data/terrain/apollo11-relief.i16
python3 docs/checks/first-signal-course.py "$grid"
python3 first-signal/derive.py "$grid" --check
python3 -m unittest discover -s docs/checks
python3 docs/checks/ray-audit.py "$grid" --check
```

Omit `--check` on the audit to print the complete JSON including coordinates, sign-change brackets and scenario extrema.
