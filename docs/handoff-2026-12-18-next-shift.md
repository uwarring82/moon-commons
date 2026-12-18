# Moon Commons · The next shift · 18 December 2026

[Offline Trial 04 and facilitator key](../fourth-signal/README.md) · [Trial 03 publication](handoff-2026-12-18-pages-03.md) · [Decision log](decisions.md)

## Checkpoint

The candidate builds on [main at 6e43f19](https://github.com/uwarring82/moon-commons/commit/6e43f195c302ed3ce4f3f0ac60e97bdf52990b02). It implements one part of the [three-person exercise](contributions.md#a-challenge-made-by-visitors). A second crew can reconstruct the first crew’s assembly from a short printed or copied card. The puzzle uses predefined moves, no accounts or shared service. Card numbers are public and reusable. Ownership, persistence, duplicate submissions, visitor reporting and credit remain open design questions. The exercise makes no claim of WCAG conformance.

On 18 December at 15:41 UTC the public homepage and all three direct trials returned HTTP 200 and matched the four files in the release record. Separate Chromium sessions completed and restarted each challenge after a single HTML response. The homepage selector opened the two earlier trials in separate tabs in English desktop and German phone emulation. The release builder and all three earlier game directories are unchanged here. CI builds Trial 04 separately, outside the Pages directory.

## Reproduction

Use the locked Playwright setup in [CI](../.github/workflows/ci.yml). The following commands run from the project root.

```sh
python3 docs/checks/links.py
python3 -m unittest discover -s docs/checks
node --test *-signal/*.test.cjs
out="$(mktemp -d)"
python3 fourth-signal/pack.py > "$out/The-next-shift.html"
sha256sum "$out/The-next-shift.html"
TRIAL4_HTML="$out/The-next-shift.html" node --test fourth-signal/browser.test.cjs
```

The standalone candidate SHA-256 is `0cdbe62fb203e80f7305a6c828a2cea8f8223203fbcefe416873ca6db1c16399`. Local checks passed for 14 Python tests, 39 Node tests including Chromium, 19 packed browser scenarios across all four current builds and three separate checks against the archived Trial 02. Rebuilding the public site produced no differences against the three-trial release. Keep the archived Trial 02 distinct from the version with extra controls in the source checkout.

Independent review found a D-pad trap on the disabled test button and loss of focus when the workshop was hidden. The Trial 04 controller now skips disabled controls and returns to a visible action. The card number also scrolled out of view on a 320 × 568 German screen. The card heading now receives focus and the number stays visible. Both issues have regression tests. Chromium produced a single A4 page with the card alone in each language.

## Next review

Try a real phone, controller and screen reader. Can a second person reproduce the settings without seeing the first screen? Can they explain why a successful deployment might still give a blocked path? Check the case where a crew moves the socket back and only one shift remains. No human sessions or physical print tests have been conducted here. The next release decision is separate. If publication is requested, retain all three current URLs and verify their original files along with the new entry.
