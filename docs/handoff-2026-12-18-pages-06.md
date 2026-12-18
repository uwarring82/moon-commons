# Moon Commons · Trial 06 publication · 18 December 2026

[Play Departure window](https://uwarring82.github.io/moon-commons/sixth-signal/) · [Controls and evidence](../sixth-signal/README.md) · [Development handoff](handoff-2026-12-18-orbits.md) · [Previous release](handoff-2026-12-18-pages-05.md)

## Release

[PR #16](https://github.com/uwarring82/moon-commons/pull/16) merged at [add22b8](https://github.com/uwarring82/moon-commons/commit/add22b83ec49f46722f752dc348d017ededb093c). The merge has the same tree as the [reviewed version](https://github.com/uwarring82/moon-commons/commit/43f5670be941fc3f0a4d2c4c966664d7566cdf4f). Both [PR checks](https://github.com/uwarring82/moon-commons/actions/runs/50347953170) and [merged-main checks](https://github.com/uwarring82/moon-commons/actions/runs/50348737833) passed.

[Pages commit 6aa0b61](https://github.com/uwarring82/moon-commons/commit/6aa0b613e5c9a5ee58d12b75952bee6b8cea9636) updated the homepage and added the permanent Trial 06 page. The five earlier games retained their original bytes. The [deployment](https://github.com/uwarring82/moon-commons/actions/runs/50349117663) passed.

| Public entry | SHA-256 of the full HTML file |
| --- | --- |
| [Trial 06 · Departure window](https://uwarring82.github.io/moon-commons/sixth-signal/) and [homepage](https://uwarring82.github.io/moon-commons/) | `404ff1f80e2cf535c4d873b53023abef968e3507e7c602e5b40ced54ccabe864` |
| [Trial 05 · Far side delivery](https://uwarring82.github.io/moon-commons/fifth-signal/) | `d86218e9bf94a4a1e4f3f7323875bdb51904934e85f5bfe36de94c75fb07cea8` |
| [Trial 04 · The next shift](https://uwarring82.github.io/moon-commons/fourth-signal/) | `0cdbe62fb203e80f7305a6c828a2cea8f8223203fbcefe416873ca6db1c16399` |
| [Trial 03 · Fold for flight](https://uwarring82.github.io/moon-commons/third-signal/) | `3048462c07b6fdbc5727aa0a97a1d9d3d402b62047da3b17a07873fe351eb911` |
| [Trial 02 · Over the ridge](https://uwarring82.github.io/moon-commons/second-signal/) | `66c0fe8a0b84e5176aeaa52f908b5304d8857a8855349235dc32ba39a302c677` |
| [Trial 01 · First Signal](https://uwarring82.github.io/moon-commons/first-signal/) | `4aeebd5ba2f713c92343306e25b4607e299bd9660add9a7448be3a2e911a649f` |

## Live checks

At 17:26 UTC on 18 December 2026 the homepage and all six direct URLs served HTTP 200 with the expected digests. Each fresh Chromium session went offline after its first HTML response. Each trial completed a challenge and reset without further requests or page errors.

- Both Trial 06 entry points exercised Apollo 11 and 17 through parking, restart, injection and the correction decision. At the scheduled braking time, the simulated omissions gave rounded offsets of 1,618 and 636 km. The corrected paths reached their fitted targets. [The model limits](../sixth-signal/README.md#what-the-checks-establish) explain why a missed correction cannot establish impact or clearance.
- The English desktop and German phone layouts each opened all five earlier trials in separate tabs. A second check kept all seven pages open at once, with different missions selected in the two Trial 06 tabs. Finishing and resetting the older trials left both mission choices intact.
- A saved Trial 05 flight reopened at its permanent address. The fast route completed at 60 h 30 min with 0.5 Wh left. The coast route completed at 75 h 30 min with 1.5 Wh left, including after a checkpoint replay. For an older homepage checkpoint, append its fragment, including the `#`, to the permanent Trial 05 URL.
- The phone layout used touch emulation. Physical phones and controllers were outside these checks.

## Reproduce the site

Run `python3 docs/checks/build-pages.py _site` in a checkout with the history of `gh-pages` and a new output directory. In a shallow checkout, use the commands below to compare the seven public responses. The [builder](checks/build-pages.py) checks all six digests and the selectors before writing anything. Supply the archived Trial 02 because its published controls predate the later source changes.

```sh
set -eu
out="$(mktemp -d)"
url=https://uwarring82.github.io/moon-commons
curl -fsSL "$url/second-signal/" -o "$out/previous.html"
python3 docs/checks/build-pages.py "$out/site" --trial-02 "$out/previous.html"
cmp "$out/site/index.html" "$out/site/sixth-signal/index.html"
for slug in '' first-signal/ second-signal/ third-signal/ fourth-signal/ fifth-signal/ sixth-signal/
do
  curl -fsSL "$url/${slug}" -o "$out/live.html"
  cmp "$out/live.html" "$out/site/${slug}index.html"
done
```

[CI](../.github/workflows/ci.yml) compares the earlier games with the [five-trial publication](https://github.com/uwarring82/moon-commons/tree/2279b4be6ae5aaeef59ea5c0d776943f81fe5505) and exercises the staged files in Chromium. Staging and CI do not automatically publish. Keep all six direct trial paths when updating the homepage.
