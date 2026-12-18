# First Signal

[Moon Commons](../README.md) · Proposed first playable release

**Can you get a signal over the ridge?** A rover is waiting beside a low rise. You have a folding antenna and a crew on the other side. You can try the equipment, change where you park and tell the people building the game what happened, all in one short visit.

The [original exercise](../first-signal/README.md) and [second trial](../second-signal/README.md) let you compare the two mast heights. Both are limited to one track and a simulated relay. The rest of this page describes the proposed visitor release.

## What visitors should be able to feel

Open the browser directly into a small lunar test area near Apollo 11. Label it **Practice · 21 July 1969, 18:00 UTC**, using [Moon Twin's daylight preset](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/explorer/ephemeris.mjs). This fixes the lighting for repeat visits. The shared world keeps its own current lighting ([D-03](decisions.md)). Distinguish the simulated equipment and exercise from the terrain source. Let the visitor act immediately. Offer a guided route and free exploration of the same patch.

| Action | What changes on screen | What to listen or feel for |
| --- | --- | --- |
| Fit the mast to the rover | The hinge lines up, the mast locks into its socket and the folded outline changes. | A short click and optional controller pulse confirm the fit. |
| Drive below the ridge | The wheels follow the slope. The ridge blocks the path to the practice relay. | The rover's response to steering and braking changes with the slope. A signal indicator and a caption explain the loss of contact. |
| Raise the mast or drive higher | A visible line to the relay clears the terrain. Send a test pulse and see the reply. | A tone inside the headset and a matching visual pulse confirm reception. |
| Park and return | The rover and antenna retain their last confirmed positions and configuration. | The log shows what the visitor achieved. Find responses to private reports by build under **What's new**. |

Build the course so both solutions can be discovered. Test the line between antenna tips against the same terrain the visitor sees. Explain that this exercise models a clear path between two radios. A clear path alone cannot establish that real equipment would connect.

Browsers may block sound until the visitor interacts with the page. Let the first action, fitting the mast, unlock sound. Never wait for a sound to confirm a result.

Keep all essential feedback readable with sound and vibration off. Provide equivalent controls for touch, keyboard and gamepad. Show a short build identifier, **What's new** and **Known issues**. Keep earlier milestones available for comparison with separate practice saves. Visitors should be able to try a change that they suggested.

## A candidate course on measured ground

**Proposed, [D-10](decisions.md).** Moon Twin's [close Apollo 11 survey](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/docs/terrain.md) covers a 512 m square around Eagle at 2 m spacing. The terrain is **measured** by LROC stereo (NASA/GSFC/Arizona State University). The rover, mast heights and relay are **game assumptions**. The clearances are **calculated**.

The western edge of the survey cuts through a crater. Its eastern rim crests near 180 m west and 120 m north of Eagle, 2.7 m above the landing point. Place the practice relay 84 m east and 132 m north of Eagle, 156 m from the lander, with its tip 3 m above the ground. Driving west along the proposed course drops the rover 6.6 m over 56 horizontal metres. The mean descent is 6.7° overall and about 9° over the final 26 m.

| Park this far west of Eagle, 120 m north | Ground height | Mast lowered, tip at 1.5 m | Mast raised, tip at 3.5 m |
| --- | --- | --- | --- |
| **180 m**, on the crest | +2.7 m | Clear by 1.5 m | Clear by 2.4 m |
| 196 m | +1.9 m | Clear by 0.5 m | Clear by 2.2 m |
| **210 m** | +0.4 m | Blocked by 0.9 m | Clear by 0.9 m |
| 212 m | +0.1 m | Blocked by 1.1 m | Clear by 0.7 m |
| 220 m | −0.9 m | Blocked by 2.0 m | Blocked by 0.3 m |
| **236 m** | −3.9 m | Blocked by 4.5 m | Blocked by 2.8 m |

Guide visitors to the three stops in bold without giving away the solution. At **180 m** the path clears the ground either way. At **210 m** raising the mast clears the path. This stop gives more balanced margins (−0.92 m and +0.88 m) than 212 m. At **236 m** the visitor must drive back uphill.

### Reproduce the course check

Run the [check](checks/first-signal-course.py) with Python 3 and NumPy from the repository root, pointing it at [the pinned grid](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/data/terrain/apollo11-relief.i16). It verifies the SHA-256 digest before reading the file.

```sh
python3 docs/checks/first-signal-course.py ../moon-twin/data/terrain/apollo11-relief.i16
```

Clearance is the smallest sampled height of the line between antenna tips above the terrain. The script samples about every metre, interpolates the grid bilinearly and accounts for lunar curvature. The [terrain audit](course-validation.md) compares these samples with continuous bilinear terrain and the triangles in the pinned Moon Twin base mesh. All guided signs agree, with four discrepancies near grazing elsewhere on the track.

- Moving the relay 12 m in each of 24 directions, 15° apart, preserved every outcome in the table. All sub-metre margins changed by less than 0.1 m.
- Separately, with the relay fixed, sampling ±2 m in both axes at 0.5 m spacing gave the intended outcomes at all 81 positions around each guided stop.

### Limits of the evidence

- The original five rows had three sub-metre margins (196 m lowered, 212 m raised, 220 m raised). Both values at the new 210 m stop also fall below one metre. The [LROC survey](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11) reports 0.77 m [relative vertical precision at 90% confidence](https://data.lroc.im-ldi.com/lroc/view_rdr/SHAPEFILE_NAC_DTMS). That statistic applies to relative heights. The uncertainty of the minimum clearance along each path remains unknown. The [confidence audit](confidence.md) found successful local stereo correlations at the endpoints and nominal bilinear minima, plus suspicious pixels along each ray. A [coherent change to the ridge](course-validation.md) can reverse the high-mast result at B.
- In plan view the nearest nominal ray passes 128.05 m from Eagle. The rover track stays at least 216.33 m away. All equipment, routes and photograph stations in [Moon Twin's pinned site plan](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/data/sites/apollo11/site.json) lie within about 60 m. This checks separation from mapped features only. Agree a keep-clear radius before fixing the course.
- The crater has no name in the survey. Do not invent one for the exhibit without saying so.

## Let visitors try every milestone

Give the exhibition one stable browser link and a matching QR code. Open the latest playable build there. Alongside it, keep a dated list of earlier trials with short descriptions of what changed, following the [Game Labs example](https://github.com/uwarring82/game-labs/tree/6834592d83d5a12498ca84cae8500457cbbf78d1#every-development-stage-stays-playable).

Start with the practice rover and one ridge. Test the drive locally before connecting a feedback service. Each release should name one change visitors can feel and one question the team wants them to test. Later releases can add the workshop, flights and shared supply missions.

## Command Center is always within reach

This sketch shows the first visitor release. The local driving trial has no reporting service and collects no feedback.

![A blocked practice signal leaves the private report form available. Choose a prompt and review an optional note before sending.](figures/command-center.svg)

Keep a labelled **Command Center** control in the driving view and pause menu. Add it to the workshop when that opens. Also make it available on a simple page if the 3D view fails. Opening it parks the practice rover, releases driving inputs and remembers the current view. Closing it returns focus to the same control.

| Choose | Who receives it? | What happens? |
| --- | --- | --- |
| **Send a test signal** | The simulated relay | Terrain and antenna height determine whether the path is clear. |
| **Report a problem** | The game's designated reviewer | The visitor selects a prompt and can add a note. |
| **Suggest an improvement** | The same reviewer | The visitor can suggest a change to the software build they tried. |

A visitor in the valley can report a broken antenna even when the simulated radio is out. Sending a real report still needs a network connection.

## First release feedback

[Decision D-02](decisions.md) keeps the first visitor release simple. A visitor can file a private report using only a controller. The whole group can try the fix.

1. **Choose a prompt.** Offer **Control does nothing**, **I am stuck**, **Something looks wrong** and **I have an idea**. Allow an optional text note. Keep the draft on the device until the visitor chooses **Send**.
2. **Check the report.** Show the recipient, software build identifier, prompt and note. Let the visitor edit or cancel. Ask them to leave out names, contact details and return passes. Omit screenshots and visit history.
3. **Send and resume.** Show **Received** and a report number only after the service saves the report. If the connection drops, show **Unsent** or **Delivery unconfirmed** and offer retry. Reuse the same submission identifier so a lost acknowledgement cannot create a duplicate. Return to driving at the same spot.
4. **Try the fix.** Publish a summary in **What's new** for each software build. Explain the change, outstanding problem or decision and link to the practice task. For example, “You can now reach the mast switch with the map open. Try it with a controller.” Keep the original report private. Use [invented examples](contributions.md) for public issues.

Before collecting any visitor feedback, name the reviewer, set retention and deletion rules and explain them to visitors before they send. On kiosk exit or timeout, clear drafts, retry data and receipts. A local prototype without a service must make that clear and never claim delivery.

## First release checks

| Try this | Pass condition |
| --- | --- |
| Walk up to a kiosk for the first time | Within a minute the visitor can fit a part or move the rover and tell what changed. No registration or microphone prompt appears. |
| Lose the simulated link and file a report using only the controller | A prompt alone is enough. The service saves the report and the visitor can resume at the same spot. |
| Type a note, cancel, then switch kiosk users | No discarded note reaches the service. Exit or timeout clears drafts, pending retries and receipts before the next visit. |
| Lose the network after sending, then retry | The visitor sees a pending state until delivery is confirmed. The service saves exactly one report. |
| Return after a fix | Anyone can find the change under **What's new** and retry the task without the original receipt. No private report appears there. |

## Later proposal for voice and private threads

Revisit voice and two-way conversations only after the venue accepts an inbox owner, legal basis, retention period and safeguarding rules for replies, including those to younger visitors ([D-02 and D-12](decisions.md)). Start recording only on request, offer playback or discard before sending, keep text available and release the microphone on exit. Test permission denial, cancellation and kiosk handover. A receipt alone must never open a private thread.
