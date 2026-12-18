# Fold for flight · Trial 03

[Moon Commons](../README.md) · [Building table](../docs/building-table.md) · [Folding challenge](../docs/contributions.md#a-challenge-made-by-visitors) · [Development handoff](../docs/handoff-2026-12-18-fold.md)

**Can you get the mast past the canopy and still reach the relay?** Choose a mast, a hinge socket and the direction in which it folds. Predict which check might fail. Test the folded assembly, raise the mast and send a pulse from B. Change one choice at a time and use **Test log** to compare the results.

**Startklar verstaut** · Wähle **DE**, einen Mast, ein Gelenk und die Klapprichtung. Passt der Mast liegend auf den Rover? Kommt er beim Aufrichten am Dach vorbei? Sende einen Testimpuls von B und vergleiche zwei Entwürfe im **Protokoll**.

## Play online or offline

Open [Trial 03 on GitHub Pages](https://uwarring82.github.io/moon-commons/third-signal/) or start [index.html](index.html) in a browser from a checkout. Or run the following command at the repository root and open the resulting file offline.

```sh
python3 third-signal/pack.py > Fold-for-flight.html
```

The file includes the rover artwork, terrain values, model and interface in both languages. Only the optional links to earlier trials and the terrain audit need a connection. The [project root](https://uwarring82.github.io/moon-commons/) follows the latest trial. From the Trial 03 building table, choose **Trial 03** in the top bar for [Trial 02](https://uwarring82.github.io/moon-commons/second-signal/) and [Trial 01](https://uwarring82.github.io/moon-commons/first-signal/). Each trial runs independently. See the [Trial 03 release record](../docs/handoff-2026-12-18-pages-03.md) and [current staging commands](../docs/handoff-2026-12-18-pages-05.md).

| Input | Controls |
| --- | --- |
| Touch or pointer | Select an option in each pair. The large button runs the next check. After a result, switch a part or return to assembly. |
| Keyboard | Tab or Shift+Tab between controls. Enter or Space selects. Escape dismisses the log or trial list. |
| Standard gamepad | Press and release a button to wake the controller. Use the D-pad to move focus, the bottom face button to select and the right stick to scroll. Right face button closes a panel. External links need a keyboard or pointer. |

Changing a part cancels any motion and resets the current checks. The log holds the latest outcome of each distinct build in this page, up to eight rows. Entries survive a language change. Restart clears the log and returns to the fixed mast at socket 01. Reload also restores the browser language. There are no visitor records, accounts, uploads or saved builds. Motion can be skipped via the system's reduced motion setting. Instructions and outcomes are available as text.

## A two-person exercise

Have one builder choose the parts and a second predict whether the moving shaft will hit the roof. Swap roles. Find two builds for which raising the mast succeeds but the replies differ. What did you hold fixed? What does a reply actually show? An extra challenge is to find a mast that fits flat but cannot rotate fully. Completion alone tells us little about understanding.

<details>
<summary>Facilitator key and numerical checks</summary>

| Mast | Socket | Fold toward cab | Fold toward tail |
| --- | --- | --- | --- |
| Fixed | 01 | Seat collision | Blocked, −0.92 m |
| Fixed | 02 | Blocked, −0.92 m | Blocked, −0.92 m |
| Telescopic | 01 | Seat collision | Canopy collision at 73.6° |
| Telescopic | 02 | Clear, +0.88 m | Beyond rear edge |

At socket 02, fold toward the cab and compare only the mast. Both designs fit and rise. Their phase centres match the two heights tested at B in [Trial 02](../second-signal/SECTION.md). Swapping the mast changes both packed length and final height. Only final height enters the radio check. Fold direction has no effect on a successfully deployed mast.

</details>

## Where the numbers come from

The equipment, dimensions and mounting options are **invented game geometry**. The [original rover drawing](rover.svg) is an illustration of the kit. The side view uses an ideal plane with x toward the rear and z upward in metres. The pivot sits 1.00 m above the ground. The two socket positions are x = 1.65 and 2.65. The unused socket lies flush. The mast is a segment with round ends and a 0.04 m radius. The lengths to the antenna reference point are 0.50 m for the fixed mast and 0.95 m for the packed telescopic mast. The telescopic mast extends to 2.50 m only after rotation. Contact counts as a failure.

1. **Pack.** The whole horizontal capsule must lie between x = 0 and 3.30. It must clear the seat envelope at x = 0.55–1.38 and z = 0.92–1.55. Once it fits, horizontal reach decreases during rotation.
2. **Raise.** The canopy occupies x = 0.55–1.77 and z = 1.55–1.68. A fixed mast reaches at most 1.54 m including its cap. At socket 02 even the nearest canopy corner is farther than the telescopic swing radius, since hypot(0.88, 0.55) exceeds 0.95 + 0.04. A tall shaft folding toward the tail at socket 01 first touches the corner when 0.55 cos θ − 0.12 sin θ = 0.04. The contact is 0.562 m along the shaft, within its length. [The model](kit.js) uses this analytic angle, independent of animation speed. The geometry is specific to these eight builds. Hinge forces, tolerances, flexure and out-of-plane motion are omitted.
3. **Call.** Translate the rover so the active hinge is always over B, 210 m west and 120 m north of Eagle. The antenna phase centre is 1.5 or 3.5 m above local ground. The [existing continuous calculation](../second-signal/section.js) uses [Moon Twin terrain](../docs/course-validation.md) derived from LROC stereo imagery, NASA/GSFC/Arizona State University. The relay is 294 m east and 12 m north of B. The chart exaggerates height with the same scale for both builds. A positive minimum vertical gap yields a simulated reply. Terrain uncertainty can change the sign. Frequency, diffraction and receiver performance are outside this model.

The [geometry tests](kit.test.cjs) independently check distances from finite segments to rectangles, including angles on either side of contact, and compare margins with the [reference audit](../docs/checks/ray-audit.json). The [browser checks](browser.test.cjs) cover the interaction sequence. No new runtime or test packages are required. [D-09, D-10 and D-16](../docs/decisions.md) retain their previous status.
