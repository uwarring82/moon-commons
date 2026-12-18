# First Signal · Trial 01

**[Play on GitHub Pages](https://uwarring82.github.io/moon-commons/first-signal/)**

**Can you get a signal over the ridge?** Fit the mast, drive down the inner wall and send a pulse. Try to get a reply from midway down. Then try the lower wall. Can you explain which part of the landscape interrupts contact?

For offline play, open [index.html](index.html) from a local checkout in a browser. No installation or server is needed. To prepare a single file that works offline, run this from the repository root.

```sh
python3 first-signal/pack.py > First-Signal.html
```

This is an English-language, single-player exercise. It keeps state only in the open tab. Command Center explains the exercise, model and limits. It collects no feedback. Reloading starts over. The [first visitor release](../docs/first-signal.md) has further requirements including private reports, confirmed receipts and kiosk handover.

## Operate the rover

| Action | Touch or pointer | Keyboard | Gamepad |
| --- | --- | --- | --- |
| Drive and brake | Hold West or East, release to brake | Left or right arrow | Left stick |
| Drive to a stop | Choose A, B or C | 1, 2 or 3 | Use manual drive |
| Fit, raise or lower the mast | Mast button | M | Bottom face button |
| Park and send | Test pulse | P | Right face button |
| Switch view | Mountain icon | R | Use keyboard or touch |
| Park and read instructions | Command Center | Tab to Command Center and press Enter | Use keyboard or touch |

Escape closes Command Center or parks the rover. A pulse parks it for a repeatable comparison. A position shortcut drives at simulated speed. A manual drive input takes over. The ridge profile compresses the track to show even a distant obstruction. The relay is further east, beyond both views. The line in the profile is projected onto the driving plane. The actual ray turns slightly north.

All core actions have named controls. Keyboard users can fit the single antenna at its socket, select a stop and test either height without aiming at the canvas. A live text region announces changes in path state, the parked position, the clearance and the next objective. Sound is optional. Screen reader usability, physical controller behaviour and WCAG conformance remain to be tested.

## What the exercise measures

The [model and reproduction notes](MODEL.md) distinguish the calculated terrain profile and line of sight from assumed driving parameters. The rover travels 56 horizontal metres, from 180 to 236 m west of Eagle at 120 m north. The time label uses the [Moon Twin daylight preset](../docs/checks/practice-sky.mjs). Sunlight from the east and the illustrated Earth phase follow the preset approximately. The enlarged Earth, surrounding mountains, textures, rock positions, stars, vehicle, shadows and pulse timings are illustrative. No historical rover, real radio equipment or full sky rendering is implied.

The [decisions](../docs/decisions.md) leave course adoption, accessibility, driving parameters and reuse terms open. The 2 m LROC source grid remains with Moon Twin. This implementation contains a reproducible one-dimensional profile and calculated path values, with no imported image, font, mesh, third-party client library or external runtime request. The review of reuse and contribution terms under D-16 is outstanding.

## Check a build

Run the [numerical checks](MODEL.md#reproduce-the-checks). With [Playwright](https://github.com/microsoft/playwright) (tested with 1.62.1, [Apache 2.0](https://github.com/microsoft/playwright/blob/main/LICENSE)) and Chromium available, run the browser test too. Set `CHROME_BIN` to select an installed Chromium executable. Playwright is a development dependency only.

```sh
npm ci --prefix first-signal --ignore-scripts
first-signal/node_modules/.bin/playwright install --only-shell chromium
node --test first-signal/model.test.cjs first-signal/browser.test.cjs
python3 first-signal/pack.py > First-Signal.html
TRIAL_HTML=First-Signal.html node --test first-signal/browser.test.cjs
```

[First Signal CI](../.github/workflows/ci.yml) runs on pull requests into `main` and pushes to `main`. It checks the README entry point, relative links and diagrams, reproduces the pinned Moon Twin results, and exercises both the source and packed page in Chromium. The public site is served separately from `gh-pages`. To verify a publication, compare the SHA-256 of `First-Signal.html` with the file served at `/first-signal/`. The project root tracks the latest trial.

The browser test advances the frame clock in 50 ms increments. It covers the guided exercise, keyboard, touch, focus, interruption with a simulated stick, movement limits, viewport widths and absence of external requests. A physical kiosk trial is still needed.

<details>
<summary>Expected observations for the facilitator</summary>

| Stop | Tip 1.5 m | Tip 3.5 m |
| --- | --- | --- |
| A · Crest | Clear +1.50 m | Clear +2.39 m |
| B · Midway | Blocked −0.92 m | Clear +0.88 m |
| C · Lower wall | Blocked −4.48 m | Blocked −2.82 m |

Get a reply at B, send a blocked pulse at C and get a reply uphill to finish. At B, compare antenna heights without moving. At C, leave the mast raised and change position. Ask the visitor which intervention worked in each case and what else a real radio would need. The displayed hundredths are numerical results. Local terrain uncertainty is unresolved.

</details>
