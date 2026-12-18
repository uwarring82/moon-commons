# Moon Commons · Trial 03 publication · 18 December 2026

[Project entry](https://uwarring82.github.io/moon-commons/) · [Folding challenge and controls](../third-signal/README.md) · [Trial 03 development handoff](handoff-2026-12-18-fold.md) · [Previous publication](handoff-2026-12-18.md)

## What is live

[PR #10](https://github.com/uwarring82/moon-commons/pull/10) merged at [74fa366](https://github.com/uwarring82/moon-commons/commit/74fa366f1e03adeff86720463660c176bb472ee6) with the [reviewed tree](https://github.com/uwarring82/moon-commons/tree/9d113d33ffcf77115aaef38f7f6e0da1de0a2a7a). Both [PR CI](https://github.com/uwarring82/moon-commons/actions/runs/50322938603) and [merged-main CI](https://github.com/uwarring82/moon-commons/actions/runs/50323915718) passed. [Pages commit a384c90](https://github.com/uwarring82/moon-commons/commit/a384c90dd4daafb3cac38a32df4fbaa7b3186b5a) passed the [deployment workflow](https://github.com/uwarring82/moon-commons/actions/runs/50324328182).

| Direct entry | SHA-256 of the complete HTML response |
| --- | --- |
| [Trial 03 · Fold for flight](https://uwarring82.github.io/moon-commons/third-signal/) and [project root](https://uwarring82.github.io/moon-commons/) | `3048462c07b6fdbc5727aa0a97a1d9d3d402b62047da3b17a07873fe351eb911` |
| [Trial 02 · Over the ridge](https://uwarring82.github.io/moon-commons/second-signal/) | `66c0fe8a0b84e5176aeaa52f908b5304d8857a8855349235dc32ba39a302c677` |
| [Trial 01 · First Signal](https://uwarring82.github.io/moon-commons/first-signal/) | `4aeebd5ba2f713c92343306e25b4607e299bd9660add9a7448be3a2e911a649f` |

Both earlier URLs retained their original files byte for byte. The newer Trial 02 keyboard and controller changes remain available from the source checkout. Their packed digest starts with `29631587`. The stage builder rejects that file as a substitute for the original Trial 02. Releasing those changes is a separate choice.

## Independent play check

All four public URLs returned HTTP 200 after publication. The response bodies matched the digests above. Each downloaded page was exercised separately in a fresh Chromium context with one HTML response allowed, followed by offline play. There were no additional requests or script errors.

- First Signal and Over the ridge each started at A. Both heights were tested at B, followed by a failed raised pulse at C and a successful return uphill. Restart restored the initial position and removed the mast. Trial 02 also showed the hypothetical ridge.
- At both Trial 03 entries the trial menu linked to the two earlier URLs. A fixed mast failed the simulated call. A telescopic mast on the rear hinge folded toward the cab succeeded. Switching language retained both results and restart cleared them.

These are automated checks. Physical controllers, speech output and visitor comprehension remain to be tested.

## Reproduce the site

With Python 3 and a clone that includes the history of `gh-pages`, run `python3 docs/checks/build-pages.py _site` from the repository root. The output directory must be new. For a shallow clone, use the following equivalent command sequence. The builder checks the previous file against its pinned digest before staging anything.

```sh
out="$(mktemp -d)"
curl -fsSL https://uwarring82.github.io/moon-commons/second-signal/ -o "$out/previous.html"
python3 docs/checks/build-pages.py "$out/site" --trial-02 "$out/previous.html"
cmp "$out/site/index.html" "$out/site/third-signal/index.html"
for slug in '' first-signal/ second-signal/ third-signal/
do
  curl -fsSL "https://uwarring82.github.io/moon-commons/${slug}" -o "$out/live.html" &&
    cmp "$out/live.html" "$out/site/${slug}index.html" || exit 1
done
```

[CI](../.github/workflows/ci.yml) reads the archived release at its pinned Git revision, compares both earlier files, and exercises the published controls separately from the additional Trial 02 controls in source. Staging and CI do not automatically publish. Keep the three permanent trial paths when a later milestone replaces the root.
