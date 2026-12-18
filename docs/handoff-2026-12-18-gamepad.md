# Moon Commons handoff · Comparing pulses with a controller · 18 December 2026

This Trial 02 candidate starts at [954be7c](https://github.com/uwarring82/moon-commons/commit/954be7cc5a1c439f4fa6467fa80addf7987b8a3c), which includes the [shortcut switch](handoff-2026-12-18-keyboard.md). See the [milestone handoff](handoff-2026-12-18.md) for the deployed files. [D-09](decisions.md) remains proposed.

## What to try

At B, record both mast heights. At C, test the tall one. Drive back uphill for a reply. Open the comparison with the left face button, read the results, then change the ridge with the bottom button. The tall-mast illustration at B changes from +0.88 m clear to −0.12 m blocked. The table still shows the recorded values. Press the right or left face button to return. [Controls in both languages](../second-signal/README.md#play-independently)

The controller acts on a new button press. After a panel change, loss of focus or controller change, it waits for neutral input. Scrolling is continuous. The right stick scrolls the page or the comparison. In the comparison the D-pad also scrolls. A device must report the standard mapping. The first such controller in the browser's list takes precedence. Controller input stays off in Command Center and trial selection.

## Checks and limitations

Both new comparison paths initially failed at opening the panel. Separate review found that switching controller slots could operate the mast and short screens could hide the objective. The candidate adds a neutral check at device changes and vertical scrolling. The [browser tests](../second-signal/browser.test.cjs) cover these cases, held buttons at panel boundaries, the German result on a short screen, English results without a canvas, and explicit clear, blocked and untested cell labels in the browser accessibility tree.

The [reproduction commands](handoff-2026-12-18-keyboard.md#reproduce) passed locally with Playwright 1.62.1 and Chromium 158 from the Sparticuz package via CHROME_BIN. Across both trials, 15 model tests passed and eight browser scenarios passed on each of source and packed HTML. Trial 01 matched the archived SHA-256. The staged root and Trial 02 were identical.

## Next device check

Use this checkout or its packed file. On a physical standard controller, repeat the task in English and German. Hold the return button as the panel closes and verify that the rover stays put and no pulse appears. Disconnect during motion, reconnect with a stick held, then centre it before driving again. On a short screen check that the right stick reaches the task and the comparison shows the changed result.

With a screen reader, navigate the table by row and column. Listen for stop, height, result and gap, including an untested cell. Check the spoken language and the return to the comparison button. Keep device observations separate from any later visitor study. Automated input and browser snapshots cannot establish physical usability, speech quality or comprehension. No visitor reports were collected.
