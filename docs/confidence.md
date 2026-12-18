# Which survey pixels support First Signal?

[Course proposal](first-signal.md#a-candidate-course-on-measured-ground) · [Results](checks/confidence.json) · [Ray coordinates](checks/ray-audit.json) · [Reproduction code](checks/confidence.py)

**18 December 2026 · D-10 remains proposed.** A suspicious stereo match contributes to the first place the low ray at C meets the ground. Its deepest obstruction sits elsewhere. This distinction matters when showing a visitor where the signal stopped.

## Reading the map

The [LROC Apollo 11 survey](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11) uses the January 2011 stereo pair M150361817 and M150368601 (L/R), NASA/GSFC/Arizona State University. The [confidence image](https://data.lroc.im-ldi.com/lroc/view_rdr_product/NAC_DTM_APOLLO11_CONF) records a **category** for each source elevation. The [product codebook](https://pds.lroc.im-ldi.com/data/LRO-L-LROC-5-RDR-V1.0/LROLRC_2001/DATA/SDP/NAC_DTM/APOLLO11/NAC_DTM_APOLLO11_README.TXT) identifies 3 as suspicious, for example after a failed image match, and 10 through 14 as successful correlations. Other codes distinguish missing, shadowed, saturated, interpolated or manually edited terrain. Only 3 and 10–14 occur on these paths.

| Stop | Local rover codes (four pixels) | Suspicious / all distinct pixels along ray | Suspicious at minimum, low / high | Suspicious at first contact, low / high |
| --- | --- | --- | --- | --- |
| A | 12, 13, 13, 13 | 15 / 412 | 0 / 0 | clear / clear |
| B | 13, 13, 13, 14 | 16 / 460 | 0 / 0 | 0 / clear |
| C | 12, 12, 12, 12 | 22 / 500 | 0 / 0 | **1** / 0 |

The relay draws on codes 13, 13, 14, 14. The table counts local support separately from the shared height zero. **All four pixels at the Eagle datum carry code 3.** A common vertical translation cancels between antenna elevations and terrain before rounding. Do not infer the absolute height of Eagle from these differences.

Each 2 m Moon Twin post uses four native elevations with positive bilinear weights. For each ray, split its horizontal projection wherever it crosses a local grid line. The set of contributing posts is constant inside each segment. Count each native pixel in the union once, including the endpoints. Paths overlap and the two mast heights share a footprint. The counts give neither the relative weights of the pixels nor independent trials.

The sampled and continuous bilinear calculations agree on the flags in the table. The sampled first contact uses both samples bracketing the crossing. At C with the low mast, both methods involve the suspicious native pixel at **row 8466, column 1414** (zero based), one of nine contributing pixels. The continuous ray first meets the ground at 228.58 m west, 120.28 m north of Eagle. The minimum occurs at 184.00 m west, 121.95 m north. Coordinates here describe the calculation. The check covers the guided rays, leaving other parking positions and alternative meshes unassessed for confidence.

## What changes if the flagged terrain moves?

Shift every code 3 native elevation coherently by −1 m, then separately by +1 m. Rebuild the grid, subtract the new central height, quantize, re-anchor both tips and solve again for the continuous bilinear minimum and first intersection. The metre is a stress amplitude motivated by the order of magnitude of possible processing artifacts discussed in the codebook. No such bias has been measured here.

- All six clearance signs survive both shifts. The largest margin change occurs at A with the raised mast. Raising the flagged elevations reduces clearance from 2.392 m to 1.809 m, with the minimum moving from 34 m to 70 m east.
- At C with the low mast the minimum stays at −4.481 m. The first intersection moves **2.355 m toward the rover** under +1 m and **1.374 m toward the relay** under −1 m, measured in plan. Other nominal intersections stay fixed to the reported precision.

Successful matches can still have correlated errors. The survey's [relative vertical precision](https://data.lroc.im-ldi.com/lroc/view_rdr/SHAPEFILE_NAC_DTMS) is 0.77 m at 90% confidence. The 1.81 m RMS difference against seven LOLA tracks includes error from both products. Neither statistic supplies a per-pixel Gaussian width or a probability of clearance. The [stereo methods paper](https://doi.org/10.1016/j.icarus.2016.05.012) discusses terrain quality. Resolving local errors would require further evidence, including checking shaded relief for seams or processing artifacts and independent elevations or justified spatial covariance. Geometric clearance alone cannot predict radio reception.

## Reconstructing the registration

The [pinned grid](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/data/terrain/grids.json) traces the close survey through an intermediate product. We tested the following reconstruction against the delivered bytes. Both PDS3 images have version v1.9, the same observation times and matching equirectangular projection fields. Both have 13,978 rows and 2,111 columns. The DTM is little-endian 32-bit floating point. The confidence map is unsigned 8-bit. Use the attached labels' image pointers to skip the different headers.

Use the [scene station](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/data/sites/apollo11/site.json) at 0.67416° N, 23.47314° E. The map uses a 1° standard parallel and 180° central meridian. For local east and north in metres, use the labelled resolution `P = 15161.67521207` pixels per degree and scale `s = 2.0000000000006` m per pixel. Indices start at zero at the centre of the northwestern pixel.

```text
row = 18747.5 − 0.67416 P − north / s
col = 2374376.5 + cos(1°) [(23.47314 − 180) P + east / (s cos(0.67416°))]
```

The centre falls at fractional row 8526.10503903 and column 1528.53800339. Bilinear height interpolation, centre subtraction and nearest-centimetre rounding reproduce **66,049 of 66,049** signed little-endian posts byte for byte. Shifting the sampling window one native pixel east changes 65,897 posts. One pixel south changes 65,629. This verifies the mapping to the simulation grid. The site plan's mapped lander differs from the scene station by about 0.49 m in projection and absolute registration remains unvalidated.

## Reproduce the result

Run from the Moon Commons root with Python 3.11 or later and NumPy. Use the same sibling Moon Twin checkout as the [trial](../first-signal/MODEL.md#reproduce-the-checks). The command downloads about 148 MB to a temporary directory. The script checks the hashes of both images, the codebook and the Moon Twin grid. The [reference output](checks/confidence.json) includes the hashes, counts and shifted results.

```sh
pds=$(mktemp -d)
base=https://pds.lroc.im-ldi.com/data/LRO-L-LROC-5-RDR-V1.0/LROLRC_2001/DATA/SDP/NAC_DTM/APOLLO11
for suffix in E008N0234.IMG CONF.IMG README.TXT
do
  name="NAC_DTM_APOLLO11_$suffix"
  curl --fail --location "$base/$name" --output "$pds/$name"
done
python3 docs/checks/confidence.py ../moon-twin/data/terrain/apollo11-relief.i16 "$pds" --check
```

The offline [tests](checks/test_confidence.py) exercise projection, support geometry, a synthetic grid and the reference counts. Only the command above reproduces the PDS measurements. The external files stay outside this repository. [Reuse review D-16](decisions.md) remains open.
