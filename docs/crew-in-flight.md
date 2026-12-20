# Can we report our distance before Earth disappears?

**20 December 2026** · [Trial 07 · Last call](../seventh-signal/README.md) implements the spacecraft exercise on a review branch. The original discussion below records the design before implementation.

Moon Commons · Crew discussion · 19 December 2026 · Proposed exercise

[First-person views](first-person-views.md) · [Trial 06 flight model](../sixth-signal/README.md#reconstructing-the-coast) · [Flight and time](flight.md#a-choice-of-pace-one-shared-moon)

> “I can still see the whole Moon. Should I take the reading now or wait until it looks bigger?”

**Give the next watch a distance to the Moon and tell Earth how sure you are.** A larger disc is easier to measure with a coarse scale. Wait too long and its edges leave the instrument. Later still, the Moon can get between the crew and Earth. The course chosen hours ago changes when that happens.

This is a fictional watch aboard the Apollo 11 reconstruction. The [existing trial](handoff-2026-12-18-orbits.md) supports the flight paths and one course choice. The instrument, the reporting task and the crew roles below are design proposals. Nothing here changes the playable trial.

## From departure to the last call

| Moment | What the crew does | What changes |
| --- | --- | --- |
| Earth parking orbit | At orbit insertion, compare the orbital period with the time to restart. Will the rocket complete one turn or two before it fires again? Check the turn counter. | The crew checks the departure plan. Restart time and direction are fixed in the reconstruction. |
| Midcourse | The navigator predicts the effect of omitting the correction. The commander chooses the fitted impulse or the simulated omission and records the choice. | Only this action changes the velocity vector and subsequent path in Trial 06. |
| Final hour | The observer finds both edges of the Moon. The navigator turns the reading into a distance interval. The crew accepts it, repeats it or reports why it is incomplete. | The crew improves what it knows about its position. Turning to look leaves the spacecraft on its path. |
| Approaching the far side | Decide when to send a provisional or revised report. Check the direction to Earth and keep a copy aboard. | Geometry can rule out a direct path. Keep “sent”, “received” and “kept aboard” distinct. |

A solo visitor can change roles at the same frozen instant. Two visitors can pass one screen between them, with one watching through the instrument and the other reading the chart. A third can act as flight control and ask for the time, units and uncertainty behind the report. Offer equivalent named controls and text in English and German. No voice, fine aiming, second device or race against a wall clock is needed.

## The correction is a prediction exercise

At **26:44:58.64** elapsed, ask how far apart the two spacecraft positions might be when braking is due. With identical subsequent accelerations, 6.16 m/s over 49 h 04 min 51.73 s gives about **1,088 km**. In the [integrated model](../sixth-signal/coast.js) the two paths experience different gravitational accelerations. They end **1,618 km** apart at **75:49:50.37**. Both numbers describe separation at the same time. Neither is a height above the Moon.

The corrected endpoint was used to fit the trajectory. Awarding points for getting closest would reward selecting the known answer. Ask each watch to explain the difference between the estimate and the flight computer, then check whether the course decision affects their last chance to call home.

## When is a reading good enough?

Try a centred **60° circular field** that reports the full angular diameter to the nearest degree. The crew wants to report as early as possible with a distance interval **at most 200 km wide**. These are illustrative game choices. Use the Moon's geometric outline, including the unlit part, with that aid clearly identified. Give the observer the same reading in text. Keep the precise simulated distance available for checking afterwards.

The table is for the facilitator. Read each column separately. The angles are calculated before rounding. The widths include only rounding of the angle.

| Time before planned braking | Corrected path | Skipped correction |
| --- | --- | --- |
| 60 min | 29.6° → 30° · 219 km wide · repeat | 35.3° → 35° · 160 km wide · report |
| 45 min | 37.1° → 37° · 143 km wide · report | 46.1° → 46° · 91 km wide · update |
| 30 min | 49.9° → 50° · 77 km wide · update | 65.5° · disc clipped |
| 15 min | Disc clipped · Earth clear | Disc clipped · Earth hidden |

**At 60 minutes the right call differs between the two runs.** On the corrected path, send a provisional interval if useful and measure again. On the alternate path the first reading already meets the goal. Waiting for the largest possible Moon risks losing the full disc. Allow the crew to send updates while the path is open.

> **Navigator to next watch** — At 75:04:50 elapsed, 37 degrees across. Lunar centre between about 5,405 and 5,548 kilometres away. Earth in view. Receipt unconfirmed.

## How to check the numbers

These are calculations from [A-06.1 at the project snapshot](https://github.com/uwarring82/moon-commons/tree/820364ac78acf422a82c7601847d117e61346bb4/sixth-signal). For each row subtract the indicated minutes from 272,990.37 seconds. Use both route choices in the [same elapsed-time frame](../sixth-signal/timeline.js).

- **Size.** For centre distance $d$ and spherical radius $R = 1{,}737.4$ km, the diameter is $2\arcsin(R/d)$. For a reported angle $a$, evaluate $R/\sin(\theta/2)$ at $\theta = a + 0.5^\circ$ and $a - 0.5^\circ$ to get the lower and upper distances. Round the width only at the end. Reject clipped discs before rounding. Cap the upper angle at 60° for a full disc. A centred disc just fills the field at 3,474.8 km. Check centring before interpreting a clipped view.
- **Earth.** At 15 minutes, subtract the Moon's angular radius from the angle between the spacecraft-to-Earth and spacecraft-to-Moon directions. The signed gap is **+26.8°** with correction and **−21.0°** without. Earth's angular radius is about 0.92° in both cases using 6,378 km. The Moon is nearer. The entire Earth is clear in one view and occulted in the other.
- **Limits.** This ideal instrument omits pointing error, illumination, terrain and optical bias. One range cannot determine a full orbit. The Earth check uses simultaneous positions. Actual radio contact also depends on station location, pointing, equipment and timing. A clear path alone cannot produce a receipt. No relay is assumed. The rehearsal ends at ignition, before capture.

## When would coasting be the better decision?

For a later training scenario, give the crew a real choice between acting on the current estimate and waiting for another observation. More information may narrow the predicted miss. Less time may leave too little opportunity to correct it. An explicit decision to wait advances **mission time** to the next observation. Pausing to think costs nothing.

Compare separately propagated early, late and no-burn options from the same uncertain starting conditions. Give each the same target tolerance and velocity-change allowance. Show remaining allowance and arrival error side by side. Include an already acceptable coast where an unnecessary burn wastes margin. Check that the preferred choice really changes with the evidence before offering the exercise. Trial 06 has no such alternatives or fuel model.

## Historical grounding and a paper test

In the [Apollo 11 technical crew debriefing](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11tcdb.html), Collins described difficulties aligning star and horizon observations (§6.14). Armstrong explained that cancelling the first midcourse manoeuvre helped make the second firing easier to assess (§§6.15–6.16). The skipped path in the game omits the second one. Aldrin described loss of contact as a check on the predicted geometry (§7.6). Those are precedents for crew judgement. The lunar diameter exercise and its 200 km criterion are inventions.

For a spoken test, give one visitor a rounded reading and the other the field limit and a distance lookup. Ask for a decision, then let them exchange jobs on the other route. Can they explain why the same clock reading called for a different action, and why seeing Earth cannot prove a message arrived? No playtest has been run for this proposal.
