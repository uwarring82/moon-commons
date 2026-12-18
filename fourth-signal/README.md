# The next shift · Trial 04

[Moon Commons](../README.md) · [Handover exercise](../docs/contributions.md#a-challenge-made-by-visitors) · [Development handoff](../docs/handoff-2026-12-18-next-shift.md)

**Can a second crew finish your repair using only a card?** The rover at B can raise its mast but the ridge blocks the path to the relay. You have three shifts. Choose one change and test it. If the mast hits something, try again. A change that fits and deploys uses one shift, even if it undoes the last crew’s work. A simulated reply wins.

**Schichtwechsel** · Wählt **DE**. Ihr habt drei Schichten, um das Relais zu erreichen. Ändert pro Schicht eine Sache. Bei einer Kollision dürft ihr es erneut versuchen. Gebt die Karte mit der Nummer und allen drei Einstellungen an die nächste Gruppe weiter. Auf einem zweiten Gerät beginnt sie mit **Ich habe eine Karte**.

## Play online or offline

Open [Trial 04 on GitHub Pages](https://uwarring82.github.io/moon-commons/fourth-signal/) or the [project homepage](https://uwarring82.github.io/moon-commons/). Choose **Trial 04** at the top to open [Trial 03](https://uwarring82.github.io/moon-commons/third-signal/), [Trial 02](https://uwarring82.github.io/moon-commons/second-signal/) or [Trial 01](https://uwarring82.github.io/moon-commons/first-signal/) in a separate tab.

For offline play, open [index.html](index.html) from a checkout or run the command below at the repository root. Open the resulting file in a browser. It includes the terrain values, kit, artwork and both languages. Only the optional links to earlier trials and terrain checks require a connection. See the [release record and staging commands](../docs/handoff-2026-12-18-pages-04.md).

```sh
python3 fourth-signal/pack.py > The-next-shift.html
```

- **Same device.** Copy the number and all three settings or print the card. Choose **Hide card and hand over**. The next crew reconstructs the rover. The number stays fixed. Back shows the card again.
- **Another device.** Open a fresh copy. Choose **I have a card**. Enter the number and match all three settings. The game replays a predefined history and checks the parts before the new shift begins.
- **One player.** Choose **Continue alone** to skip copying the card. The same three-shift limit applies.

Select by touch, pointer or Tab and Enter. With a standard gamepad, release the buttons after connecting. Use the D-pad to move, the bottom face button to select and the right stick to scroll. The right button or Escape closes the list of earlier trials. Use the keyboard or pointer for external links. The system’s reduced motion setting skips animation.

You can switch language at any time. Restart clears the bench. Reload also restores the browser language. The game keeps no local save, account, free text or visitor record. Anyone can copy a card. It identifies a puzzle state and grants no ownership or control of another device.

## What to compare

Keep the hinge at B. Which settings matter to folding and which matter to the final sightline? Ask the next crew to explain why it could raise the mast and still miss the relay. Try a handover in a different language and compare the reconstruction with the original.

<details>
<summary>Facilitator key</summary>

| Card | Incoming shift | Mast | Socket | Fold toward |
| --- | --- | --- | --- | --- |
| B-21 | 2 | Fixed | Rear | Tail |
| B-31 | 3 | Fixed | Middle | Tail |
| B-32 | 3 | Fixed | Rear | Cab |

The only successful sequence is to move the socket to the rear, reverse the fold toward the cab and fit the telescopic mast. The short mast gives a minimum gap of −0.92 m throughout. The final change raises the antenna from 1.5 to 3.5 m and gives +0.88 m. The socket and direction enable that deployment. Both other legal sequences use a shift undoing a change. B-31 looks like the starting build but has only one shift left.

</details>

## Evidence and limits

The [folding mechanism](../third-signal/README.md#where-the-numbers-come-from), shift rules and artwork are invented. The [path calculation](../second-signal/SECTION.md) reuses the measured [Moon Twin terrain profile](../docs/course-validation.md) derived from LROC stereo imagery, NASA/GSFC/Arizona State University. A positive minimum vertical gap along the modelled line gives a simulated reply. Terrain uncertainty can change its sign. The drawing is illustrative. The game does not model diffraction, link power or real mission performance.

The [shift tests](shift.test.cjs) traverse every reachable sequence and check both heights against the [ray audit](../docs/checks/ray-audit.json). [Browser tests](browser.test.cjs) cover independent devices, bad copies, reversals, controller navigation, printing, reset during motion and both languages. A successful automated handover tells us whether the rules work in software. Understanding the card is a question for visitors.
