# Moon Commons · Trial 05 publication · 18 December 2026

[Play Far side delivery](https://uwarring82.github.io/moon-commons/fifth-signal/) · [Controls and facilitator key](../fifth-signal/README.md) · [Development handoff](handoff-2026-12-18-delivery.md) · [Previous release](handoff-2026-12-18-pages-04.md)

## Release

[PR #14](https://github.com/uwarring82/moon-commons/pull/14) merged at [a4943d8](https://github.com/uwarring82/moon-commons/commit/a4943d8ad51477eb23acea5af04cabe32369deb5). The merge and the [reviewed head](https://github.com/uwarring82/moon-commons/commit/f1113dc73c785963a44fa506392bf32f725176c7) have the same tree. [PR CI](https://github.com/uwarring82/moon-commons/actions/runs/50339639142) and [merged-main CI](https://github.com/uwarring82/moon-commons/actions/runs/50342004165) cover the flight model and the packed game.

[Pages commit 2279b4b](https://github.com/uwarring82/moon-commons/commit/2279b4be6ae5aaeef59ea5c0d776943f81fe5505) changes only the homepage and the new Trial 05 path. The four previous paths retain their original bytes. Use the permanent Trial 05 address for checkpoints so the links continue to load the right game after the homepage changes.

| Public entry | SHA-256 of the full HTML file |
| --- | --- |
| [Trial 05 · Far side delivery](https://uwarring82.github.io/moon-commons/fifth-signal/) and [homepage](https://uwarring82.github.io/moon-commons/) | `d86218e9bf94a4a1e4f3f7323875bdb51904934e85f5bfe36de94c75fb07cea8` |
| [Trial 04 · The next shift](https://uwarring82.github.io/moon-commons/fourth-signal/) | `0cdbe62fb203e80f7305a6c828a2cea8f8223203fbcefe416873ca6db1c16399` |
| [Trial 03 · Fold for flight](https://uwarring82.github.io/moon-commons/third-signal/) | `3048462c07b6fdbc5727aa0a97a1d9d3d402b62047da3b17a07873fe351eb911` |
| [Trial 02 · Over the ridge](https://uwarring82.github.io/moon-commons/second-signal/) | `66c0fe8a0b84e5176aeaa52f908b5304d8857a8855349235dc32ba39a302c677` |
| [Trial 01 · First Signal](https://uwarring82.github.io/moon-commons/first-signal/) | `4aeebd5ba2f713c92343306e25b4607e299bd9660add9a7448be3a2e911a649f` |

## Live checks

The [GitHub Pages deployment](https://github.com/uwarring82/moon-commons/actions/runs/50342378945) passed. At 16:50 UTC on 18 December, the homepage and all five direct trial URLs returned HTTP 200 and matched the digests above. Each fresh Chromium session went offline after one HTML response, completed a challenge and restarted without another request or a script error.

- The fast approach on the homepage confirmed delivery at 60 h 30 min with 0.5 Wh left. The coast approach on the direct Trial 05 page confirmed at 75 h 30 min with 1.5 Wh left. Reopening each checkpoint restored one delivery and allowed one receipt.
- From the English desktop and German phone layouts, the selector opened all four earlier trials in separate working tabs. In a separate run, all five were open together. Resetting Trials 01–04 offline left the flight at 60 h 30 min with 16.5 Wh available. Sending spent 16 Wh. Opening and resetting a separate copy of the checkpoint left the first result unchanged.
- The release commands below also reproduced all six served files. The browser checks used emulated viewports and input. Physical devices and visitor understanding remain untested.

## Reproduce the site

Run `python3 docs/checks/build-pages.py _site` in a checkout with the history of `gh-pages` and a new output directory. With a shallow checkout, use the commands below to stage the files and compare the six public responses. The [builder](checks/build-pages.py) checks all five digests and the selectors before writing anything. Pass the original Trial 02 publication because the source checkout includes later keyboard and controller changes.

```sh
set -eu
out="$(mktemp -d)"
url=https://uwarring82.github.io/moon-commons
curl -fsSL "$url/second-signal/" -o "$out/previous.html"
python3 docs/checks/build-pages.py "$out/site" --trial-02 "$out/previous.html"
cmp "$out/site/index.html" "$out/site/fifth-signal/index.html"
for slug in '' first-signal/ second-signal/ third-signal/ fourth-signal/ fifth-signal/
do
  curl -fsSL "$url/${slug}" -o "$out/live.html"
  cmp "$out/live.html" "$out/site/${slug}index.html"
done
```

[CI](../.github/workflows/ci.yml) compares each earlier game against the [previous release](https://github.com/uwarring82/moon-commons/tree/18d88d5a4b58ce97cde73947c8479ca12cde9c6d) and exercises the standalone builds in Chromium. Staging and CI do not automatically publish. Preserve all five trial paths when updating the homepage.
