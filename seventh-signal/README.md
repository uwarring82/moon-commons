# Last call · Trial 07

[Moon Commons](../README.md) · [Flight reconstruction](../sixth-signal/README.md) · [Design discussion](../docs/first-person-views.md) · [Crew exercise](../docs/crew-in-flight.md) · [Review notes](../docs/handoff-2026-12-20-crew.md)

**Can you get a useful range to Earth before the Moon cuts you off?** Take over in parking orbit. Check the planned departure, decide whether to make a midcourse correction, then use a sighting to estimate the distance to the Moon's centre. Send an interval no wider than 200 km while the whole Earth is in view.

**Letzter Ruf** · Wähle **DE**. Prüfe den Abflug, entscheide über die Kurskorrektur und bestimme die Entfernung zum Mondzentrum. Sende einen Bereich von höchstens 200 km Breite, solange die Erde frei sichtbar ist. Probiere auch Apollo 17.

## Play independently

Open [index.html](index.html) directly in a checkout. Or run `python3 seventh-signal/pack.py > Last-call.html` at the repository root and open that single file. All flight data, visuals, languages and controls work offline. The Apollo menu links to the six earlier public trials. Following a reference or a public game link uses the network. Nothing is stored or transmitted outside this page during play. Reloading clears the watch.

- Choose **Apollo 11** or **Apollo 17**. At the top, the book opens the crew log and **?** explains the mission. On small screens the restart action is in the guide.
- **Window** gives a simulated view at the spacecraft. **Chart** shows the same instant in an orthographic projection. Solid amber marks the flown track. The dashed forecast uses the fitted path until you choose. Drag the window, use the named Earth and Moon locks or choose **Look** and use arrows. The Earth lock favours the horizon in low orbit. The view switches to the Moon at the final hour and back to Earth at 15 minutes. You can point elsewhere at either stop. Looking never steers.
- Predict the number of whole parking turns. Use the arrow to jump or play the continuous trajectory. **Auto** speeds through the coasts while retaining time to see the departure burn. Switch to **1×** for real elapsed seconds. Both stop at the same decisions. Backgrounding or opening a dialog pauses playback. The clock displays whole elapsed seconds, truncated. T− counts down to the scheduled braking instant.
- Apply the fitted velocity change or skip it. The two positions still coincide at that instant. Try a sighting at T−60, −45 or −30 minutes, or pause between them. The scope centres once for the reading. Send now or wait for a narrower interval. A clipped disc cannot replace a stored measurement. A provisional transmission stays in the log. Partial or hidden Earth keeps the report aboard. **Sent** is an unconfirmed simulated transmission.
- Compare the two views at the same instant after arrival. Switch paths with a common pointing direction towards Earth at T−15 and −10 or the Moon at T−45 and ignition, using the corrected path as reference. Replay from the decision to change your own route. Capture and landing are outside this exercise.

On a shared screen, pass between an observer and a navigator. All essential steps also work alone with Tab and Enter, touch, or a standard controller. The D-pad visits buttons, the bottom face activates and the right face exits a dialog or Look. The right stick scrolls until Look is active. The text readout works without canvas. Choose the jumps for still views.

## What is measured

The [geometry](navigation.js) uses the unchanged [A-06.1 coast](../sixth-signal/coast.js). The observer is at the spacecraft position. A ray intersects the nearest geometric sphere. The Earth and Moon have radii of 6,378 and 1,737.4 km. The fixed 60° circular reference field sits inside the wider window. An angle is rounded to the nearest degree after checking that the disc fits. Invert the two rounding limits with the [formula and worked example](../docs/crew-in-flight.md#how-to-check-the-numbers). Cap the upper angle at 60°. Compare the unrounded interval width to 200 km, then round each displayed value independently. A reading gives a range and cannot determine the full orbit.

The signed gap subtracts lunar angular radius from the angle between body centres. With the Moon in front, a gap beyond Earth's angular radius gives a clear line. A gap below its negative hides Earth. Between the two, the crew waits. This uses simultaneous positions and ideal geometry. Station location, propagation delay, weather, antenna performance and confirmation are outside the model. The instrument, the timing of the handover and the threshold are game choices.

The [view](window.js) uses the interpolated Sun direction. [Surface relief, albedo, oceans, clouds and lighting](surfaces.js) are original illustrations. Shadow fill makes the geometrical limb readable. The sky's stars are decorative. The lunar map faces Earth approximately and the terrestrial map rotates in the launch frame. Neither supplies landmark navigation, a historical weather record or an Apollo window reconstruction. The [chart](chart.js) changes frame during departure and an hour before braking. It preserves equal projected scales. Use the three-dimensional geometry to check occultations.

## Reproduce

Use Node 24, Python 3 and the Playwright dependency locked in [Trial 01](../first-signal/package.json).

```sh
node --test seventh-signal/navigation.test.cjs seventh-signal/watch.test.cjs
(cd first-signal && npm ci --ignore-scripts --no-audit --no-fund && ./node_modules/.bin/playwright install --only-shell chromium)
node --test seventh-signal/browser.test.cjs
python3 seventh-signal/pack.py > Last-call.html
TRIAL7_HTML=Last-call.html node --test seventh-signal/browser.test.cjs
```

Set `CHROME_BIN` to an existing Chromium executable to use that installation. No external runtime packages or media are required. The project still has [an open licensing decision](../docs/decisions.md).
