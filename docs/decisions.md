# What is settled?

[Moon Commons](../README.md) · Decision log · Opened 18 December 2026 · [Glossary](glossary.md)

The design pages speak in the imperative. **Show**, **keep** and **never** describe a proposal until this page says otherwise. Look here before building on a rule.

| Status | Meaning |
| --- | --- |
| **Open** | A question still needs a proposal or a choice. |
| **Proposed** | A candidate answer awaits the maintainer's decision. |
| **Agreed** | The maintainer accepted it. The row carries a date and a link to the discussion. |

Record **Tested on paper** separately with a link to what happened when someone tried the idea with people, paper or bricks. An agreed design may still need testing. A calculation alone cannot establish that visitors can use it.

Each row moves by pull request. Link the issue, test report or review that justifies the change. A row that is set aside stays in the table with the reason.

The rows below come from the [design review of 18 December 2026](https://github.com/uwarring82/moon-commons/issues/1) and its [consolidated view](https://github.com/uwarring82/moon-commons/issues/1#issuecomment-7838698448).

## Four choices that shape the first prototype

The maintainer accepted these four design choices on 18 December 2026. Visitor testing is still ahead.

| ID | Choice | Decision | Status |
| --- | --- | --- | --- |
| D-01 | **Exhibition assumptions** | Use the placeholders below for planning and load tests. Replace them when a venue is known. | **Agreed** · [18 December 2026](https://github.com/uwarring82/moon-commons/pull/2#issuecomment-7839229761) |
| D-02 | **First release feedback** | [First Signal](first-signal.md) takes selectable prompts and optional private text. Confirm storage with a receipt. Answer common questions by software build in **What's new** without publishing visitor details. Voice and private threads are deferred. | **Agreed** · [18 December 2026](https://github.com/uwarring82/moon-commons/pull/2#issuecomment-7839229761) |
| D-03 | **Night at Apollo 11** | Label practice with a fixed daylight epoch, 21 July 1969 at 18:00 UTC. In the shared world use current modelled lighting and allow night operations. Earth stays high over Tranquility Base, but its phase and earthlight vary through the [night](visits.md#the-closing-time-test). | **Agreed** · [18 December 2026](https://github.com/uwarring82/moon-commons/pull/2#issuecomment-7839229761) |
| D-04 | **Flight at different speeds** | Play a [precomputed, versioned trajectory](flight.md#a-choice-of-pace-one-shared-moon) at any rate. Pin the initial state, events, resource history and decision points. Test pause, resume and arrival across speeds. See the [Trial 05 rehearsal and limits](handoff-2026-12-18-delivery.md), [Trial 06 reconstructed departures](handoff-2026-12-18-orbits.md) and [Trial 07 crew stops](../seventh-signal/README.md). | **Agreed** · [18 December 2026](https://github.com/uwarring82/moon-commons/pull/2#issuecomment-7839229761) |

### Placeholder assumptions for D-01

These assumptions describe a test scenario. The 13,500 cumulative deployments help size a load test. Concurrent users, the number of objects still active at closing and actual staffing remain unknown.

| Assumption | Placeholder |
| --- | --- |
| Venue and operator | Not named |
| Opening period | 90 days |
| Deployed builds | 150 a day, so about 13,500 by closing |
| Floor staff during opening hours | 2 |
| Exhibition languages | 2 |
| Visitors who come back | A small minority |
| Who runs the world after closing | Not named |

## Before a prototype that saves anything

| ID | Question | Where it arises | Status |
| --- | --- | --- | --- |
| D-05 | What is the unit of ownership: a person, a crew, a return pass or a character? | [Glossary](glossary.md), [visits](visits.md) | Open |
| D-06 | Does rover charge run down while its owner is away? | [Clock table](earth.md#what-keeps-running-while-you-are-away) | Open |
| D-07 | Does surface driving, including a long trip on the route map, consume shared time, personal time or none? | [Clock table](earth.md#what-keeps-running-while-you-are-away), [layers](layers.md) | Open |
| D-08 | State that one world service is the single authority for changes, with duplicate-safe actions. The pages imply it. | [Layers](layers.md), [visits](visits.md) | Proposed |
| D-09 | Proposed target for non-3D interfaces is [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Let visitors select a part and socket by name, hear the fit result and operate the mast by keyboard or touch without seeing the scene. | [First Signal](first-signal.md), [layers](layers.md), [Trial 02 controller and pulse table checks](handoff-2026-12-18-gamepad.md), [Trial 03 building table](../third-signal/README.md), [Trial 04 handover checks](handoff-2026-12-18-next-shift.md) | Proposed |
| D-10 | Use the measured crater rim west-north-west of Eagle as the First Signal course. | [Candidate course](first-signal.md#a-candidate-course-on-measured-ground) · [Terrain audit](course-validation.md) | Proposed |
| D-11 | Try metres and seconds under lunar gravity. Label traction, braking and speed limits as game assumptions. | [First Signal](first-signal.md) | Proposed |

[First Signal](../first-signal/README.md) and [Over the ridge](../second-signal/README.md) explore D-09 to D-11 without saving a visit. These decisions remain proposed. For D-10, the [single-pixel audit at C](handoff-2026-12-18-pixel.md) shows why the first contact can move while the deepest obstruction stays fixed. The [closing-time sequence](visits.md#the-closing-time-test), [project boundaries](layers.md#proposed-dependencies) and [Command Center wireframe](first-signal.md#command-center-is-always-within-reach) illustrate the design questions from [review](https://github.com/uwarring82/moon-commons/issues/1#issuecomment-7838698448).

## Before the first public test

| ID | Question | Where it arises | Status |
| --- | --- | --- | --- |
| D-12 | Before collecting even text, name the reviewer and define the purpose, legal basis, retention and deletion rules and safeguards for children. Agree separate recording and private reply safeguards with the venue before adding those features. | [First Signal](first-signal.md) | Open |
| D-13 | When does an uncollected object leave the live map, and how close may another crew build to a parked vehicle? | [Visits](visits.md) | Open |
| D-14 | Content rules for builds and call signs, a report control on every object and a steward who can hide an object pending review. | [Contributions](contributions.md) | Open |
| D-15 | The return pass: reusable or single use, one per person or per crew, and how a lost pass is recovered. | [Visits](visits.md) | Open |
| D-16 | An inventory of every upstream asset with its terms, and the terms under which contributions to these pages are accepted. | [Building table](building-table.md), [contributor guide](../CONTRIBUTING.md) | Open |

## Can wait

| ID | Question | Where it arises | Status |
| --- | --- | --- | --- |
| D-17 | Should the steps that find, match and check real mission updates live with Moon Twin, leaving the replay and the protection of visitor work here? | [World updates](world-updates.md), [layers](layers.md) | Open |
| D-18 | A row and an owner for the technical and cultural neighbours that the gallery would link to. | [Layers](layers.md) | Open |

## Direction already stated

The maintainer set these out in the first version of the pages. None has been tested on paper yet.

| ID | Direction | Source | Status |
| --- | --- | --- | --- |
| S-01 | Every visit leaves a record. | [Visits](visits.md) | Proposed |
| S-02 | The astronaut, rover and builds stay where the visitor left them until collected. | [Visits](visits.md) | Proposed |
| S-03 | Anyone can inspect a parked object and build nearby. Moving a rover requires ownership or an explicit loan. | [Visits](visits.md) | Proposed |
| S-04 | The browser kit is open to everyone. A matching physical kit is an option at the museum. | [Visits](visits.md), [building table](building-table.md) | Proposed |
| S-05 | The official game stays free to play and free of advertising. | [README](../README.md) | Proposed |

D-13 bears directly on S-02. Settle them together.
