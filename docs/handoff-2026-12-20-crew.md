# Last call · 20 December 2026

[Trial 07](../seventh-signal/README.md) implements the spacecraft watch discussed at [ad1fbd5](https://github.com/uwarring82/moon-commons/commit/ad1fbd5fbf3dc6a9aa888a4e000d03a3af8dee63). This is a review build. It leaves the [six-trial publication](handoff-2026-12-18-pages-06.md) untouched.

## What to check in review

1. Start Apollo 11. One complete turn precedes the restart. Apply the correction. At T−60 the sighting gives 219 km width. At T−45 it gives 143 km. Send the second interval. Try T−15, then T−10 and finish. The gap at T−15 is about +26.8°. The fitted offset rounds to zero.
2. Swap the replay path at T−15 without moving the observer's viewing axes. The gap becomes −21.0° and the other endpoint is 1,618 km from the planned point. Retry from the decision, skip the burn and take the T−60 reading. It is already 160 km wide. Wait until T−30 to see clipping. An attempt at T−15 keeps the stored report aboard.
3. On Apollo 17 predict two whole turns. At T−10 the corrected flight has lost Earth while the skipped one still sees it. A universal rule to skip or apply is misleading. The planned endpoint was fitted. The omission is a sensitivity experiment and is especially sensitive to the rounding of Apollo 17 inputs.
4. Ask a visitor what changed immediately after the burn and what they would send next time. No visitor session has been run. Browser checks cover emulated devices and controllers. Physical phones, controllers, assistive technology and museum conditions still need evaluation.

The independent code review found misleading metrics after swapping paths, stale controls during play and a phone layout that hid the instrument when scrolling. Replay now uses the displayed path for its own metrics, the watch asks visitors to pause before taking a reading, and portrait mode keeps the window visible. Automated checks cover these cases.

## Reproduction and publication

The [reproduction steps](../seventh-signal/README.md#reproduce) exercise both source and packed HTML. The local run passed 12 new model checks and five offline Chromium scenarios on each form. The existing six releases were staged separately with the archived Trial 02 and matched all release digests. The release builder and earlier trial directories have no changes.

If publication is approved later, keep all six archived builds, check every selector link and stage the seventh independently before updating Pages. This work does not authorise publishing. The rover camera, actual attitude reconstruction and a choice between early and late burns under navigation uncertainty remain separate proposals.
