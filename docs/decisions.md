# What is settled?

[Moon Commons](../README.md) · Decision log · Opened 18 December 2026 · [Glossary](glossary.md)

The design pages speak in the imperative. **Show**, **keep** and **never** describe a proposal until this page says otherwise. Look here before building on a rule.

| Status | Meaning |
| --- | --- |
| **Proposed** | Written down, with a recommendation where one exists. Nobody has tested or accepted it. |
| **Tested on paper** | Someone tried it with people, paper or bricks and recorded what happened. |
| **Agreed** | The maintainer accepted it. The row carries a date and a link to the discussion. |

Each row moves by pull request. Link the issue, test report or review that justifies the change. A row that is set aside stays in the table with the reason.

The rows below come from the [design review of 18 December 2026](https://github.com/uwarring82/moon-commons/issues/1) and its consolidated view.

## Four choices that shape the first prototype

These need the maintainer's answer. Each recommendation is a proposal.

| ID | Choice | Recommendation | Status |
| --- | --- | --- | --- |
| D-01 | **Exhibition assumptions.** Wait for a real venue or work with placeholders? | Use the placeholders below now. Replace them when a venue is known. Every proposal can then be tested against numbers. | Proposed |
| D-02 | **Feedback in the first release.** Voice, private threads and a staffed inbox from day one, as [First Signal](first-signal.md) describes, or less? | Start with the selectable prompts and a text field. Give a receipt. Answer per build under **What's new**. Add voice and private threads once an inbox owner, a legal basis, a retention period and a safeguarding rule are written down and the venue accepts them. | Proposed |
| D-03 | **Night at the Apollo 11 entrance.** The Sun is down there for half of every month, and arrival joins the shared world's real lighting. | Run First Signal at a fixed, dated practice epoch and label it. In the shared world, keep real lighting and make night a condition to play in. Earth stands about 66° above the horizon at Tranquility Base and is close to full during local night. | Proposed |
| D-04 | **How the flight stays identical at every pace.** Integrate in the browser or play back a prepared trajectory? | Play back a precomputed, versioned trajectory at any rate. The 1× and accelerated flights then match by construction. Test consumables and decision points instead. | Proposed |

### Placeholder assumptions for D-01

None of these values describes a real venue. They exist so that a rule can be checked against a number.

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
| D-09 | Name an accessibility target for every surface outside the 3D view, and describe a route through building that does not depend on sight. | [First Signal](first-signal.md), [layers](layers.md) | Open |
| D-10 | Use the measured crater rim west-north-west of Eagle as the First Signal course. | [Candidate course](first-signal.md#a-candidate-course-on-measured-ground) | Proposed |
| D-11 | Drive at real scale and speed under lunar gravity, or at a game scale that is labelled as such? | [First Signal](first-signal.md) | Open |

## Before the first public test

| ID | Question | Where it arises | Status |
| --- | --- | --- | --- |
| D-12 | Under-age visitors, the legal basis for any recording, and a safeguarding rule for private replies. | [First Signal](first-signal.md) | Open |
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
