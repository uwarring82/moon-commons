# Over the ridge · Trial 02

[Play in English or German](https://uwarring82.github.io/moon-commons/second-signal/) · [First Signal · Trial 01](https://uwarring82.github.io/moon-commons/first-signal/) · [Course audit](../docs/course-validation.md)

A rover and a relay sit on opposite sides of a lunar ridge. Can you tell when changing the equipment will help and when you need to change where you park?

**Über den Kraterrand** · Wähle DE oder EN in der oberen Leiste. Montiere den Mast, wähle B und teste beide Höhen. Was passiert bei C? Unter **Impulse und Gelände vergleichen** kannst du prüfen, wie ein höherer Kamm das Ergebnis ändern würde.

## Play independently

These controls describe the checkout. The [published Trial 02](../docs/handoff-2026-12-18.md) predates the [shortcut switch](../docs/handoff-2026-12-18-keyboard.md) and [controller comparison](../docs/handoff-2026-12-18-gamepad.md).

Open [index.html](index.html) from a checkout or pack the trial into a single file with `python3 second-signal/pack.py > Over-the-ridge.html` from the repository root. No installation, network access, account or previous run is required. The source page reuses the archived rover, scenery and track files. The packed build contains them all. Following a public link in the packed file opens a separate online page.

Choose **Trial 02** in the top bar to open the unchanged original in a new tab. Both builds run separately. No saves, telemetry submissions, personal data entry, feedback service or multiplayer. Restart clears the run, grip and sound. Reload also restores the browser language default.

| Action | Touch or pointer | Keyboard | Standard gamepad |
| --- | --- | --- | --- |
| Fit or toggle mast | Mast button | M | Bottom face button |
| Drive and brake | Hold West or East, release to brake | Left or right arrow | Left stick |
| Drive to A, B, C | Select the letter | 1, 2, 3 | D-pad right, down, left |
| Park and send | Test pulse | P | Right face button |
| Compare results | Compare pulses & terrain | R | Left face button |
| Scroll the page or comparison | Swipe or scroll | Page Up or Page Down | Right stick vertically, also D-pad up or down in comparison |
| Change the ridge in comparison | Raise ridge by up to 1 m | Tab and Enter | Bottom face button |
| Change grip | Command Center → Reduced grip | Tab and Enter | Use keyboard or touch |
| Park or close a panel | Open the panel or choose × | Escape | Open comparison to park, right or left face button to return |

Use a controller the browser recognises as standard. Press and release a button to wake it. Release the controls and centre both sticks after opening or closing the comparison and when switching controllers. The pulse table labels each result **Clear**, **Blocked** or **Untested**. The hypothetical ridge changes only the illustration. Reopen the panel to start with the survey model again. Command Center, language, sound, restart and trial selection still need keyboard or touch.

**Mit dem Gamepad** · Drücke zum Vergleichen die linke Aktionstaste. Scrolle mit dem rechten Stick oder im Vergleich mit dem Steuerkreuz nach oben und unten. Mit der unteren Aktionstaste änderst du den Kamm. Mit der rechten oder linken kehrst du zurück. Lass dazwischen die Tasten los und die Sticks in die Mitte zurückkehren.

A short tap or an assisted click gives a small drive input. A marker selection parks first and drives to the exact stop. Speed and position are horizontal, positive west for the calculation. The rover travels 180–236 m west of Eagle along a line 120 m north. The time label uses the [practice daylight preset](../docs/checks/practice-sky.mjs). No historical rover or radio operation is depicted.

In **Command Center → Letter and digit shortcuts**, turn off 1–3, M, P and R if they conflict with assistive controls. **Leitstelle → Buchstaben- und Ziffernkürzel** does the same in German. Tab, Enter, the arrow keys and Escape still work. Restart keeps the choice for this page; reloading turns shortcuts back on.

Every essential observation is available in text, including the first obstruction, the smallest gap, its location and the next objective. Sound is opt-in. The game works without a canvas context. Reduced motion suppresses the signal animation. The drive still takes simulated time. Physical controller, screen-reader and museum usability tests remain open. No WCAG conformance claim is made.

## A question for the exhibition

**Can visitors distinguish a change of height from a change of position?** Invite a pair to predict whether the relay will answer before each pulse. Ask which one thing changed between two trials. In German, ask “Was habt ihr verändert, und was ist gleich geblieben?” Let them try the original as a comparison. Avoid interpreting success at the controls as evidence they understood the explanation.

<details>
<summary>Facilitator check and expected observations</summary>

1. At B, test both heights in either order. The first blocked ray touches ground about 13.6 m east, but penetrates deepest 30 m east. The recorded minimum changes from −0.92 to +0.88 m. Repeating one height cannot satisfy this comparison.
2. Drive to C. Even the tall mast fails (−2.82 m). A low-mast test is optional. Its first contact is particularly uncertain.
3. Return uphill and get a reply with the tall mast. A reply with the short mast cannot finish the position comparison. At B the tall mast again clears the ridge. Free driving continues after completion.
4. Open the comparison. Change the modelled ridge only in the separate illustration at B. A smooth 1 m peak changes the tall result to −0.12 m. Ask whether this proves the ridge is higher. The extra height is an invented sensitivity test.
5. For a second experiment, compare stopping on the same descent with standard and reduced grip. Use a manual drive and release. A pulse parks instantly, so it cannot measure braking.

</details>

## Evidence and checks

- The [continuous sightline](SECTION.md) replaces the sampled rule at four grazing positions in the centimetre scan. The chart follows the oblique path to the relay, exaggerating vertical relief. In the close view the horizon and foreground detail are illustrations. The dashed projection is limited by the viewport.
- The [driving model](DRIVING.md) separates the measured profile from assumed force limits. The [pixel audit](../docs/confidence.md) describes the source registration, local quality and uncertainty. The results only describe line of sight. They say nothing conclusive about real radio performance.
- [D-09 to D-11](../docs/decisions.md) stay proposed. The reuse review under D-16 remains open. No new development or runtime dependencies are introduced.

To reproduce the release, use the [Trial 01 test setup](../first-signal/README.md#check-a-build) and the [pinned grid](SECTION.md#reproduce). The output directory must be new.

```sh
python3 docs/checks/links.py
python3 second-signal/fan.py ../moon-twin/data/terrain/apollo11-relief.i16 --check
node --test first-signal/*.test.cjs second-signal/*.test.cjs
python3 docs/checks/build-pages.py _site
TRIAL_HTML=_site/first-signal/index.html TRIAL2_HTML=_site/second-signal/index.html \
  node --test first-signal/browser.test.cjs second-signal/browser.test.cjs
```

[CI](../.github/workflows/ci.yml) verifies the original published digest and checks that the project root and Trial 02 are identical. Deployment is separate. Publish the contents of the staging directory to `gh-pages` after merged-main checks. Compare each served response with the built bytes. The archived Trial 01 notes describe the root at its release date. Its permanent URL ends in `/first-signal/`.
