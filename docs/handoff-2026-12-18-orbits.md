# Trial 06 · Departure window · 18 December 2026

[Visitor instructions and model](../sixth-signal/README.md) · [Launch data and limits](../sixth-signal/LAUNCH.md) · [Flight plan](flight.md) · [Current release record](handoff-2026-12-18-pages-05.md)

## Scope and status

This branch builds on [main at d439909](https://github.com/uwarring82/moon-commons/commit/d43990942190a10932a95c7f5ba2aab6ac5098e8). It addresses the owner's concern that the line from Earth in Trial 05 skips the physics of departure. It also exercises D-04 and [review point 8](https://github.com/uwarring82/moon-commons/issues/1). A separate flight lab keeps the earlier fictional cargo flight and its checkpoints intact. CI builds the new trial outside the published site.

A-06.1 lets visitors compare two historical Saturn V ascents, parking orbits, finite departures and lunar transfers. The only route choice is the fitted midcourse impulse versus a simulated omission. Both stop at the scheduled ignition for lunar orbit insertion. There is no landing, relay game, persistent visit, consumables budget or save in this trial. Do not treat either profile as a validated cargo trajectory.

## Review and reproduction

From the repository root, with the Moon Twin revision in the workflow checked out alongside this repository, run the [model checks](../sixth-signal/README.md#what-the-checks-establish) and the commands below.

```sh
(cd first-signal && npm ci --ignore-scripts --no-audit --no-fund && ./node_modules/.bin/playwright install --only-shell chromium)
python3 docs/checks/links.py
node --test sixth-signal/browser.test.cjs
python3 sixth-signal/pack.py > Departure-window.html
TRIAL6_HTML=Departure-window.html node --test sixth-signal/browser.test.cjs
```

Local checks included 14 Python tests, 73 Node tests against source, 30 browser tests against the packed files and three more on the exact archived Trial 02. Rebuilding the five-trial site with the published Trial 02 matched the tree contents of [Pages at 2279b4b](https://github.com/uwarring82/moon-commons/commit/2279b4be6ae5aaeef59ea5c0d776943f81fe5505) byte for byte. The standalone Trial 06 SHA-256 is `404ff1f80e2cf535c4d873b53023abef968e3507e7c602e5b40ced54ccabe864`.

The independent numerical review reproduced both corrected endpoints to within 22 m with a higher-order integrator using the same forcings and fitted impulses. The physical checks use speeds and angles withheld from the fit. Review also exposed the sensitivity of the skipped Apollo 17 correction to longitude rounding. The reproducible perturbation experiment is in [fit.cjs](../sixth-signal/fit.cjs). Keep this warning visible. Offline Chromium checks include German touch controls, keyboard without a canvas, a simulated standard gamepad, seeking and large clock jumps. Physical controllers, screen readers and iOS Safari remain untested.

## Next review

Try switching between flights in side view. Ask a visitor why the local height can exceed the reference parking apogee, where the second burn occurs and why the Moon moves during the coast. Check that the selected flight and time remain clear after each view change. An independent comparison with a dense postflight Apollo 17 trajectory would add more evidence than additional decimal places.

For a subsequent approved release, preserve each of the five permanent URLs and the Trial 05 fragment reader. Pin the latest published tree and hashes, extend the staging and link checks, publish Trial 06 at its own address and recheck all six served builds. No publication is part of this branch.
