# Moon Commons · Trial 04 publication · 18 December 2026

[Play The next shift](https://uwarring82.github.io/moon-commons/) · [Controls and facilitator key](../fourth-signal/README.md) · [Development handoff](handoff-2026-12-18-next-shift.md) · [Previous release](handoff-2026-12-18-pages-03.md)

## Release

[PR #12](https://github.com/uwarring82/moon-commons/pull/12) merged at [5163b96](https://github.com/uwarring82/moon-commons/commit/5163b96b1878a9696adb33ca09ca8286930175b6). The [reviewed head](https://github.com/uwarring82/moon-commons/commit/f6b9a21ac2722c03ecdc217d50dda67d06ffbdc7) and the merge have the same tree. Both [PR CI](https://github.com/uwarring82/moon-commons/actions/runs/50331642217) and [merged-main CI](https://github.com/uwarring82/moon-commons/actions/runs/50332259691) passed.

[Pages commit 18d88d5](https://github.com/uwarring82/moon-commons/commit/18d88d5a4b58ce97cde73947c8479ca12cde9c6d) changed only the homepage and the new Trial 04 path. [GitHub Pages deployment](https://github.com/uwarring82/moon-commons/actions/runs/50332564388) serves the same standalone HTML at both addresses.

| Public entry | SHA-256 of the full HTML file |
| --- | --- |
| [Trial 04 · The next shift](https://uwarring82.github.io/moon-commons/fourth-signal/) and [homepage](https://uwarring82.github.io/moon-commons/) | `0cdbe62fb203e80f7305a6c828a2cea8f8223203fbcefe416873ca6db1c16399` |
| [Trial 03 · Fold for flight](https://uwarring82.github.io/moon-commons/third-signal/) | `3048462c07b6fdbc5727aa0a97a1d9d3d402b62047da3b17a07873fe351eb911` |
| [Trial 02 · Over the ridge](https://uwarring82.github.io/moon-commons/second-signal/) | `66c0fe8a0b84e5176aeaa52f908b5304d8857a8855349235dc32ba39a302c677` |
| [Trial 01 · First Signal](https://uwarring82.github.io/moon-commons/first-signal/) | `4aeebd5ba2f713c92343306e25b4607e299bd9660add9a7448be3a2e911a649f` |

All three prior trials retain their original bytes. In particular, the published Trial 02 predates additional keyboard and controller options in the source checkout. The builder checks its archived HTML against the release digest. Keep that distinction when comparing builds.

## Live checks

At 15:59 UTC on 18 December, all five public URLs returned HTTP 200 with the digests above. Each was opened in a fresh Chromium session. After the first HTML response the session went offline. Each game completed a challenge and restarted without another request or a script error.

- Trials 01 and 02 tested two antenna heights at B, the blocked path at C and the return uphill.
- Trial 03 compared a blocked call and a successful build, then cleared the test log.
- Trial 04 rejected a canopy collision, checked an incorrect handover, recovered the correct build and reached the relay. A fresh start also accepted a card for the last shift.
- From the homepage and the direct Trial 04 entry, the trial menu opened each earlier game in a separate tab and left the workshop intact. The checks used English desktop and German phone layouts. Physical devices and visitor understanding remain untested.

## Reproduce the site

Run `python3 docs/checks/build-pages.py _site` in a checkout with the history of `gh-pages` and a new output directory. With a shallow checkout, use the commands below to stage the files and compare the five public responses. The [builder](checks/build-pages.py) checks all four digests and the links to earlier trials before writing files.

```sh
set -eu
out="$(mktemp -d)"
url=https://uwarring82.github.io/moon-commons
curl -fsSL "$url/second-signal/" -o "$out/previous.html"
python3 docs/checks/build-pages.py "$out/site" --trial-02 "$out/previous.html"
cmp "$out/site/index.html" "$out/site/fourth-signal/index.html"
for slug in '' first-signal/ second-signal/ third-signal/ fourth-signal/
do
  curl -fsSL "$url/${slug}" -o "$out/live.html"
  cmp "$out/live.html" "$out/site/${slug}index.html"
done
```

[CI](../.github/workflows/ci.yml) compares each earlier game against the [previous release](https://github.com/uwarring82/moon-commons/tree/a384c90dd4daafb3cac38a32df4fbaa7b3186b5a) and exercises the standalone builds in Chromium. Staging and CI do not automatically publish. Preserve all four trial paths when updating the homepage.
