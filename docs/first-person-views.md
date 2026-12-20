# Where am I looking from?

**20 December 2026** · [Trial 07 · Last call](../seventh-signal/README.md) implements the spacecraft exercise on a review branch. The original discussion below records the design before implementation.

Moon Commons · Design discussion · 19 December 2026 · Crew perspective preferred · Untested

[Project snapshot](https://github.com/uwarring82/moon-commons/commit/820364ac78acf422a82c7601847d117e61346bb4) · [Flight](flight.md) · [Controls](layers.md#the-controls-deserve-a-separate-test) · [Decision log](decisions.md)

> You have just corrected your course. The Moon looks exactly where you left it. Did the burn do anything?

**Give visitors responsibility as crew members.** The observer has a view outside, the navigator has a chart and the commander has a decision to make. One person can do all three jobs. Leave room to look around without interrupting the crew with a stream of tasks.

I would start with [Departure window](../sixth-signal/README.md). The first assignment could be [Can we report our distance before Earth disappears?](crew-in-flight.md) The visitor chooses a course, decides when a measurement is good enough to report and checks whether Earth is still in view. The rover offers a second way to put the crew in charge.

| Where you are | What first person adds | What the overview still does better |
| --- | --- | --- |
| Spacecraft, Trial 06 | The Moon grows beyond the edges of your view. Looking away and finding it again gives a sense of orientation. | Shows where a small course change will take you hours later. |
| Parked rover, Trial 02 | You turn back towards a ridge. Raising the mast changes the reply while your eyes stay put. | A section through the ridge explains which part blocks the signal. |
| Workbench, Trials 03 and 04 | A builder could see which parts are within reach and what a teammate would see when taking over. | Checking folded clearances is easier when the kit and its limits are both visible. |

A free walk raises further questions about ground coverage, obstacles, body scale and the way back. I would save it for a task that calls for walking, such as finding a place to set down a relay.

## A moment aboard

1. **Look out.** At the Apollo 11 midcourse pause, let the visitor look back at Earth and then turn to find the Moon. A thin, fixed rim at the edge of the view gives a reference for scale. Keep the clock, the pending choice and a way back to the chart within reach. Leave the plotted paths on the chart.
2. **Make a prediction.** “If I apply the correction, what will I see change right now?” A companion can answer as flight control. Choose **Apply correction** or **Skip correction**. Either way, take a moment to look again at the same instant.
3. **Take a sighting.** In the final hour, estimate the distance from the Moon's apparent size. Report the interval or take another reading. A larger disc makes a coarse scale more useful until the whole disc no longer fits. The [worked example](crew-in-flight.md#when-is-a-reading-good-enough) gives different reasons to act on the two paths.
4. **Look back at Earth.** Fifteen minutes before planned braking, can a direct call still get through? Turn towards the lunar limb, check the direction of Earth and compare with the navigator's prediction. Record what you can establish about the path and what would require a reply.
5. **Try the other choice.** Return to the decision and fly the alternative. Compare the views at the same mission time. What would you do earlier on this flight?

Two people could pass one screen between them. The observer gives a time and a reading. The navigator checks the chart and advises when to send the report. No second device or live connection is needed.

## What the view can honestly show

[Trial 06, model A-06.1](../sixth-signal/README.md#reconstructing-the-coast) gives us the spacecraft position and the Moon's position at the same time. Subtracting the spacecraft position from the lunar position gives the direction and range to the Moon's centre. We can put a **simulated observer at the spacecraft**. We choose the viewing direction, roll and field of view. A historical view through a particular Apollo window would also need evidence for vehicle attitude, seat location, window geometry and obstructions. Travel direction alone cannot supply those.

Two checks make the proposal concrete. Times below are elapsed since range zero.

- **26:44:58.64** — The fitted Apollo 11 impulse changes velocity by 6.16 m/s. The mission report value is 6.37 m/s. At the instant of the modelled impulse the two trajectories share a position. With the same pointing, the Moon has the same bearing and angular size in both views. An immediate jump would teach the wrong lesson.
- **75:49:50.37** — At the fitted braking point the height is 86.7 nautical miles, about 161 km. For the trial's spherical Moon of radius 1,737.4 km, the angular diameter is twice the arcsine of radius divided by centre distance, about **133°**. A fixed 60° horizontal field would crop the disc. Looking straight at its centre could leave no sky visible. The 60° field is an illustrative design choice.

For a first look or a diameter measurement, **Find Moon** could centre the disc once and release. For a comparison, point both views along the direction from the corrected trajectory to the lunar centre at the chosen instant. Use the same roll and angular field for both. Centring each Moon separately would hide the difference in bearing. Keep any tracking or magnification explicit. A frame edge would be an illustration. Historical imagery would need its own provenance and reuse review under [D-16](decisions.md).

The fitted endpoint is a constraint. The skipped correction gives a simulated 1,618 km separation from that target at the scheduled ignition time. This is a three-dimensional distance between positions. It does not give altitude or prove an impact. Stop before capture. The [Trial 05 delivery](../fifth-signal/README.md) is a separate scenario.

## The case for the rover

Park at B in [Over the ridge](../second-signal/README.md) after driving west. **Look towards the relay** turns you back east and slightly north. Raise the mast from 1.5 to 3.5 m and send another pulse.

> Why did we get a reply? The ridge still looks the same.  
> Warum kommt jetzt eine Antwort? Der Kamm sieht noch genauso aus.

Keep the visitor's eye height fixed. Let them choose **Show the signal path** to see the line between antenna tips. The [course audit](course-validation.md) gives a minimum clearance at B of −0.92 m and then +0.88 m. At C the tall mast still gives −2.82 m. Where would you park for the next call? These are simulated geometric clearances. The ridge sensitivity exercise can even reverse the tall result at B.

The rover and relay are fictional. The [terrain samples](../second-signal/SECTION.md) cover a narrow set of paths to the relay. The exaggerated section cannot stand in for a view at eye height. A panorama would need wider terrain coverage, a stated eye position and checks against the same survey. That extra evidence is the main reason to start in flight.

## What stays in the visitor's hands

- Changing views keeps the chosen mission, time, route and pending decision. Looking around never steers or advances the clock. Opening the view during fast travel could pause it, with an explicit choice to resume. Keep [D-04](decisions.md) intact.
- Offer still views with no forced turn or camera shake. On a phone, start with **Find Moon** and **Chart**. Offer both dragging and directional buttons for looking around. Keep every essential choice available without dragging, tilting, sound or a headset.
- Preserve keyboard access and the text-only route. Give the direction, angular size and whether the disc fits in the chosen field in both English and German. The [controller](../fourth-signal/gamepad.js) already uses the right stick for scrolling. Only an explicit look mode should take it over. Back, loss of focus or disconnection should end that mode.
- Keep the six existing trials independently accessible. A visitor should be able to finish the same task from the overview alone.

## How to decide before building

A spoken walkthrough with four pairs could screen the story before anyone draws a cockpit. Give everyone the same two times and the same course choice. Tell half the pairs the chart version first and half the onboard version first. Swap roles for the second telling. Ask for the prediction before revealing the later result.

Ask “Where did you feel you were, if anywhere?” and “What did you need the chart for?” Listen for a distinction between the immediate view and the later consequence. If the story suggests a real cockpit recording or a sudden sideways leap, revise it. If the chart alone gives the same sense of being aboard, reconsider the value of the extra view. A spoken exercise cannot establish comfort, control usability or a general visitor preference.

**Still open** — Should the crew get the navigator's prediction before the first sighting or make an independent estimate first? Should looking outside be available throughout the coast? How much of the flight would visitors like to spend simply watching?

The crew perspective is the preferred direction. The assignments and instruments are proposals for discussion. No visitor study was run for this note.
