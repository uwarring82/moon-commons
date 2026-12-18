# Moon Commons handoff · Fold for flight · 18 December 2026

[Build and play Trial 03](../third-signal/README.md) · [Decision log](decisions.md) · [Previous public release](handoff-2026-12-18.md)

## Integrated work

- [PR #8](https://github.com/uwarring82/moon-commons/pull/8) merged at [470a518](https://github.com/uwarring82/moon-commons/commit/470a5181905b44af6b695260199d4e555dcad5fa). [Main CI passed](https://github.com/uwarring82/moon-commons/actions/runs/50320902904). The [single-pixel audit](handoff-2026-12-18-pixel.md) distinguishes first contact from the minimum at C.
- [PR #9](https://github.com/uwarring82/moon-commons/pull/9) merged at [324a859](https://github.com/uwarring82/moon-commons/commit/324a85903963a098a3109f9ff218a3bc99a63c0c). [Main CI passed](https://github.com/uwarring82/moon-commons/actions/runs/50321129342). Its tree `724df739f834d52a3d3db2c7e2becfcceecc94c2` matches the local integration of the two reviewed PRs. [Controller checks](handoff-2026-12-18-gamepad.md) include the hypothetical ridge.
- The [Pages branch](https://github.com/uwarring82/moon-commons/commit/f62ef6d50ca283034333ebf2ef560cef0dd711d0) still serves the earlier Trial 02 and the original Trial 01. Main also contains the [printable shortcut switch](handoff-2026-12-18-keyboard.md). Preserve this distinction in release notes.

## Candidate for review

The new exercise uses the [folding challenge](contributions.md#a-challenge-made-by-visitors). A visitor can build eight configurations, test each and compare outcomes on the same screen. The assembly and test log exist only in memory. The original drawing and invented mechanical dimensions belong to this trial. Only the terrain calculation and data are shared with Trial 02. D-09 and D-10 remain proposed. Ownership, persistence, reporting and reuse terms remain separate decisions.

Independent review found a stale open log, a drawing that suggested interference with an unused socket, different vertical scales for the two radio plots and small-screen scrolling problems. The revised build updates an open log when the swing finishes, draws the unused mount flush, fixes the plot scale and keeps the test controls within reach. The animation stops at analytical contact. No human playtest, physical gamepad check or speech test has been performed.

## Reproduce

Use the [locked Playwright setup](../first-signal/README.md#check-a-build). Local browser verification used Playwright 1.62.1 and Chromium 158 from the Sparticuz package with CHROME_BIN. CI installs the pinned Playwright browser. The third file is built separately and stays outside the Pages directory.

```sh
python3 docs/checks/links.py
python3 -m unittest discover -s docs/checks
node --test first-signal/*.test.cjs second-signal/*.test.cjs third-signal/*.test.cjs
out="$(mktemp -d)"
python3 docs/checks/build-pages.py "$out/site"
python3 third-signal/pack.py > "$out/Fold-for-flight.html"
TRIAL_HTML="$out/site/first-signal/index.html" TRIAL2_HTML="$out/site/second-signal/index.html" \
  TRIAL3_HTML="$out/Fold-for-flight.html" \
  node --test first-signal/browser.test.cjs second-signal/browser.test.cjs third-signal/browser.test.cjs
```

| File from this candidate | SHA-256 |
| --- | --- |
| First Signal | `4aeebd5ba2f713c92343306e25b4607e299bd9660add9a7448be3a2e911a649f` |
| Over the ridge, including the controller and shortcut updates | `2963158710f88ddca43e420b87a5d9519e0011eeebb1c6cbe013c9162eba753b` |
| Fold for flight | `3048462c07b6fdbc5727aa0a97a1d9d3d402b62047da3b17a07873fe351eb911` |

## Next checkpoint

Try the candidate on a real phone and a physical controller. At 01, check that the tall mast can fit flat and still hit the canopy. At 02, compare two heights with the fold direction held fixed. With a screen reader, check the selected parts, each failed check, the signed gap and the test log in both languages. In a later supervised exercise, see whether a second person can reproduce a build from its log. Respect the open safeguards before collecting any reports.

If publication is requested later, give Trial 03 its own path, preserve both previous trial URLs, decide explicitly which Trial 02 build to serve and verify the actual served bytes. This branch does not change the release builder or publish any files.
