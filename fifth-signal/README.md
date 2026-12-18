# Far side delivery · Trial 05

[Moon Commons](../README.md) · [Flight playback](../docs/flight.md#a-choice-of-pace-one-shared-moon) · [A parcel for the ridge](../docs/earth.md#a-parcel-for-the-ridge) · [Development handoff](../docs/handoff-2026-12-18-delivery.md)

**A rover needs a new hinge. Can you get the receipt home?** Fly parcel H-05 from Earth orbit to a fictional depot on the far side of the Moon. Choose an approach and compare what remains in the battery with the cost of waiting for a relay. Landing delivers the hinge. Winning takes one more step.

**Fracht zur Rückseite** · Wähle **DE**. Fliege das Ersatzgelenk zum Depot auf der Mondrückseite. Vergleiche die Ankunftszeiten und die Restenergie beider Anflüge. Wie kannst du die Lieferung auf der Erde bestätigen, wenn der Mond die direkte Sicht versperrt?

## Play online or offline

Open [Trial 05 on GitHub Pages](https://uwarring82.github.io/moon-commons/fifth-signal/). The [project homepage](https://uwarring82.github.io/moon-commons/) also opens this trial for the current release. Choose **Trial 05** at the top to open any earlier game in its own tab.

For bookmarks that keep working when the homepage changes, start at the permanent Trial 05 address above. A checkpoint made on the homepage can be moved to the permanent address by copying its entire fragment, including the `#`, after `/fifth-signal/`.

For offline play, open [index.html](index.html) from a checkout or run the following command at the project root and open the resulting file in a browser.

```sh
python3 fifth-signal/pack.py > Far-side-delivery.html
```

All game content is in the packed file. Only the optional links to earlier trials and the flight proposal need a network connection. See the [release record and staging commands](../docs/handoff-2026-12-18-pages-05.md).

- Pick a speed and launch. At 14 400×, the first 48 flight hours take 12 seconds. Pause at any time or jump to the next stop. Choose a route when the clock stops at 48 h.
- On the surface, **Wait 30 min** moves the relay and consumes battery energy. A solid path is clear. A dashed path is blocked. The two text readouts give the same information without colour or graphics. Try a direct send and a relay send. The clock stops while you think.
- Tap or click, or use Tab and Enter. With a standard gamepad, release the buttons after connecting. Use the D-pad to move, the bottom button to select and the right stick to scroll. The right button closes the trial list. Links need a pointer or keyboard. Reduced motion limits map updates during flight.
- Open **Flight log and checkpoints** and choose **Make checkpoint link**. This pauses a moving flight. Open the link in a new tab or bookmark it. It refers to this version at this address. For an offline file, leave it in place. A local file link on one device generally cannot open the file on another. Avoid sharing local paths.

A checkpoint contains only the version, route, elapsed milliseconds, phase and playback rate. Reopening it reconstructs the events and energy from the start. Restart clears the current run. A previously copied link remains valid. There are no accounts, uploads or automatic saves. Time away never advances this rehearsal.

## Try it with two people

Play the same route at two speeds. Compare the logs at the approach decision and at landing. Change routes and compare again. Which change affected the battery? Why might an earlier arrival with less energy still work? Can you deliver the hinge without ever receiving the receipt on Earth?

<details>
<summary>Facilitator key</summary>

| Approach | Landing | Energy on arrival | Waits of 30 min | Receipt time | Energy after sending |
| --- | --- | --- | --- | --- | --- |
| Fast | 60 h | 18 Wh | 1 | 60 h 30 min | 0.5 Wh |
| Coast | 72 h | 28 Wh | 7 | 75 h 30 min | 1.5 Wh |
| Coast | 72 h | 28 Wh | 8 | 76 h | 0 Wh |

At the early landing the depot sees the relay but the Moon blocks its path to Earth. At the late landing the relay sees Earth but lies below the depot’s horizon. A failed send is a free path check. Waiting again after the last opportunity leaves too little energy. The parcel is still at the depot.

</details>

## Model and limits

[Scenario H-05.1](flight.js) is an invented timing and visibility exercise. The [planet artwork](planets.js), including clouds and surface features, is illustrative. The game makes no claim of a feasible transfer, landing, relay orbit or measured radio coverage. This cargo rehearsal has no effect on a shared world.

**Clock and path.** Mission time begins at departure. Each fixed sample gives elapsed hours and a position in lunar radii in a Moon-centred plane. Positive x points away from Earth and positive y points up. Both branches share the outbound samples through 48 h. The model interpolates linearly on each leg. The flight drawings enlarge the planets and compress distances. The radio view uses equal axis scales. The log records events at mission times independent of frame rate. A step crossing a decision stops there and discards any surplus playback time.

**Energy.** Start at 100 Wh. Use 1 W during the flight and debit an additional 22 Wh for the fast approach. The depot uses 3 W while waiting. The transmitter requires 16 Wh for one successful receipt. A balance of exactly 16 Wh suffices. These are game costs.

**Geometry.** Represent the Moon by a unit disk, Earth by the point (−220, 0) and the depot by the unit vector at 45°. The relay moves counterclockwise on a circle of radius 2 with an assumed period of five hours, starting on the positive x-axis. A target lies above the depot’s local horizon if its dot product with the depot vector exceeds 1. The relay-to-Earth segment must have minimum distance greater than 1 from the origin. Grazing contact is blocked, with a numerical tolerance of 10⁻¹². The direct path never clears the Moon. Both relay legs must be clear simultaneously. Terrain, propagation delay, signal strength, diffraction, attitude and loading are omitted.

The [model tests](flight.test.cjs) compare against an independent angular construction, check continuous segment minima, enumerate the half-hour choices and compare energy, positions and events across playback rates. [Checkpoint tests](checkpoint.test.cjs) exercise reconstruction and rejection of impossible states. [Browser checks](browser.test.cjs) exercise the controls, two languages, small screens and operation without a canvas.
