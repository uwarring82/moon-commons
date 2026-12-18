# Moon Commons · Far side delivery · 18 December 2026

[Offline Trial 05 and facilitator key](../fifth-signal/README.md) · [Flight plan](flight.md) · [Decision log](decisions.md) · [Public Trial 04 release](handoff-2026-12-18-pages-04.md)

## Checkpoint

Based on [main at 951a1a9](https://github.com/uwarring82/moon-commons/commit/951a1a9ed91dead1355b6f674c8d8759a5030f86). This candidate explores D-04 and [review point 8](https://github.com/uwarring82/moon-commons/issues/1). A practice cargo flight links the [Earth workshop](earth.md#a-parcel-for-the-ridge) to a fictional depot. It uses the same hinge number, H-05, from departure to receipt. The previous games and the public [Pages release](https://github.com/uwarring82/moon-commons/commit/18d88d5a4b58ce97cde73947c8479ca12cde9c6d) remain unchanged. CI builds Trial 05 outside the site.

Scenario H-05.1 pins the departure state, elapsed time, two sampled tracks, decision, events and energy costs. Playback stops at the 48 h choice and on landing. A manually created checkpoint link replays the chosen history to the recorded time, then waits for input. Reloading a checkpoint returns to that moment. Reloading the plain page starts over. A new tab has its own rehearsal.

This is a narrower exercise than the proposed shared expedition. It freezes time while the player is away, even at 1×. It does not model an ephemeris, shuttle actual visitor stock, advance shared time, assume a real relay or create a persistent delivery. The two-dimensional visibility calculation is the only radio test. D-05 through D-08 and the visitor safeguards keep their existing status.

## Reproduction

Use the [locked Playwright setup](../.github/workflows/ci.yml) and run from the project root.

```sh
python3 docs/checks/links.py
python3 -m unittest discover -s docs/checks
node --test *-signal/*.test.cjs
out="$(mktemp -d)"
python3 fifth-signal/pack.py > "$out/Far-side-delivery.html"
sha256sum "$out/Far-side-delivery.html"
TRIAL5_HTML="$out/Far-side-delivery.html" node --test fifth-signal/browser.test.cjs
```

Standalone SHA-256 is `d86218e9bf94a4a1e4f3f7323875bdb51904934e85f5bfe36de94c75fb07cea8`. Local checks covered 14 Python tests, 54 source tests including Chromium, 25 packed browser scenarios across the five current builds and three additional checks on the archived Trial 02. Rebuilding the public site produced identical files for the homepage and all four permanent paths.

The [flight tests](../fifth-signal/flight.test.cjs) compare all rates, event crossings, both routes, all integer relay angles and every reachable surface wait. The [checkpoint tests](../fifth-signal/checkpoint.test.cjs) reject incompatible versions, impossible receipts and inconsistent histories. The [browser tests](../fifth-signal/browser.test.cjs) include a fresh context restoring a German flight in English. A separate 14 400× German phone simulation played both legs without jumping and confirmed delivery at 76 h with exactly 0 Wh left.

Review found that a button inside a collapsed log trapped controller focus and small screens could hide a second choice. The log now explicitly hides its closed content, and the viewport scrolls to the full group of actions. Restart also wins over a simultaneous clock boundary. The checks use browser emulation and a simulated gamepad.

## Next review

Try a physical phone, controller and screen reader. Have two players choose the same approach at different playback speeds. Can they account for the difference between arrival and first contact? Try changing the approach with the speed fixed. Check that the player understands which clock pauses and how a checkpoint works. No visitor data was collected. A later publication would need its own permanent path, the four existing release digests and another live verification.
