# Moon Commons handoff · One flagged pixel · 18 December 2026

This follow-up to the [terrain audit](course-validation.md) starts at [954be7c](https://github.com/uwarring82/moon-commons/commit/954be7cc5a1c439f4fa6467fa80addf7987b8a3c). D-10 remains proposed. Both playable trials and the published pages are unchanged by this investigation.

## Evidence

The [single-pixel check](confidence.md#can-one-pixel-explain-the-shift-at-c) isolates the one suspicious native pixel supporting the first hit at C with the low mast. Adjusting that height alone by ±1 m moves the hit less than moving all flagged heights together. The minimum remains −4.481 m. A facilitator can use this example to distinguish the location of first contact from the reason a ray remains blocked.

All 14 local Python tests passed, including [four new checks](checks/test_pixel_sensitivity.py). The [reproduction commands](confidence.md#how-the-bounds-work) verify the stored result using the pinned Moon Twin grid. A separate local cross-check tried all 16 combinations of floor and ceiling changes at the four posts for each shift. Each minimum and its location agreed with the nominal result, and the extreme hit shifts matched the bounds. The calculation uses the recorded pixel flags and collective perturbations from the previous [PDS replay](confidence.md#reproduce-the-result). No new native imagery was processed.

## Next checkpoint

With the same hash-verified PDS images, put code 3 at only row 8466, column 1414 in a synthetic flag mask. Keep all other entries valid and unshifted. Use [regrid](checks/confidence.py) for each sign, then compare the four rounded post changes and the continuous ray with the [recorded bounds](checks/pixel_sensitivity.json). Leave the source images and original confidence record intact. This would recover the specific rounding for that survey. Diagnosing an actual stereo artefact still calls for local image inspection and independent height evidence.
