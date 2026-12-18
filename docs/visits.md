# What survives a visit?

[Moon Commons](../README.md) · Design discussion · [What is settled?](decisions.md) · [Glossary](glossary.md)

**Current direction.** Every visit leaves a record. The astronaut, rover and individual builds stay where the visitor left them until collected. Others can inspect them and build nearby. Moving a rover requires ownership or an explicit loan. The browser kit is open to everyone, with a matching physical kit as an option at the museum.

The rules below are proposals. Try the story with two people, a paper map and a few bricks before choosing software.

## The closing-time test

![Three visits leave a mast and shelter on the ridge after Crew A collects its rover and astronaut.](figures/closing-time.svg)

| Moment | What the visitors see | What the world remembers |
| --- | --- | --- |
| Friday, at the museum | Crew A chooses a suit, selects a landing zone near Apollo 11, builds a rover with a mast and takes a return pass. | The visit and expedition begin. The manifest identifies the build, equipment and destination. The physical tray can be reused. |
| After the [accelerated flight](flight.md) | A finds the delivered rover, drives east, deploys the mast and walks uphill. | Three objects have separate identities and positions. The rover faces east, the astronaut stands uphill and the powered mast broadcasts **Shelter needed**. |
| Closing time | The kiosk clears. The last browser tab closes. | The visit ends. The rover stays parked. An offline marker preserves the astronaut's last pose and suit reserves at the ridge. |
| Saturday, at home | Crew B follows the signal, inspects the rover and builds a shelter beside the mast. | A second visit adds a shelter owned by B and a **Shelter ready** reply. A's three objects stay put. |
| The following Friday, on a phone | A uses the pass to resume, looks at the shelter and packs up the rover and astronaut separately. | A third visit records two pickups. The mast and shelter remain, and the gallery can explain what changed. |

Two weeks later, someone should be able to follow the same route even if neither builder is online. A mast can run out of power and remain in place. A saved avatar marks a paused excursion. It makes no claim that a person could live outside in a suit for weeks. On return, recheck daylight, radio coverage and the walk back before resuming. A week moves the Sun about 85° across the lunar sky, so a Friday in daylight can be followed by a Friday at night. In the [shared world](decisions.md), let crews play at night. Keep the dated daylight exercise separate.

**A repeatable Friday test.** At 12:00 UTC on 22, 23 and 29 January 2027, [Moon Twin's Eagle sky model](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/explorer/ephemeris.mjs) puts the Sun at +68.05°, +55.94° and −16.89° above the geometric horizon. At pickup Earth is 72.34° high and its disc is 50.4% illuminated. Can the crew find the same parked rover after dark, check the route and collect it exactly once? These are calculated conditions, with no local terrain mask. [Reproduce the sky checks](checks/practice-sky.mjs) against the pinned checkout.

## A return ticket for the Moon

An account makes recovery easier but can turn a five-minute museum visit into a registration exercise. A browser-only save strands the rover on a public kiosk. Try **a private return pass** for the first exhibition.

- Hand the visitor a one-time claim code on paper or let them transfer it privately to a phone. Explain why it matters before their first deployment. Let them play without a phone.
- Keep the public exhibit link separate from the private claim. A photograph of the exhibit label should let someone inspect the rover and never grant control.
- Clear the kiosk's access on exit or inactivity. A new visitor gets a new visit. The previous visitor's creations remain visible.
- Clear unsent [Command Center](first-signal.md) drafts and receipts on exit or timeout. Keep reports out of the exhibit, public log and permanent world history. Returning visitors can read **What's new** for their software build. Voice and private conversations are deferred.
- Decide how to recover a lost pass before opening. If nobody can prove ownership, keep the build parked. An optional account could help repeat visitors recover access.

## What belongs to whom?

**Look, lend, collect.** Looking includes inspecting an assembly and its public story. An owner can offer one named crew a drive, with a clear end condition. The borrower can steer, with no right to dismantle, lend again or take the rover out of the world. Try ending a loan by parking at the last confirmed stop and returning control to the owner. Show that rule before both crews agree.

**Build together.** Start settlements with separately owned modules. Crews can connect a relay, power unit and shelter through agreed attachment points. Removing a power unit leaves an unpowered shelter that its owner can reconnect. Preview the effect before pickup. A parked object gives no claim to the surrounding land. Keep shared approaches usable and protect mission exhibits from construction.

**Pick up.** Show the selected object and anything travelling inside it. Resolve passengers and loans before collection. Move the object into its owner's private inventory, ending its public presence. This is a game editing action. A simulated return flight or transport to a new landing region would need its own cargo plan. Redeployment should preserve the object's identity.

## What should the museum keep?

| Record | Purpose | Who needs it? |
| --- | --- | --- |
| Visit | A new visit ID, entry place, start and end, and links to confirmed actions. Include visits with no builds. | Restricted world service. The visitor can review their own trips. |
| Character | A figure's fictional age, appearance, roles, skills and links to its possessions. Keep the same character across birthdays and changes of suit. | The visitor controls their figure. The gallery can show an approved history without collecting the visitor's real age. |
| Supply history | A request, parcel, quantity, reservations, route, delivery and acknowledgement. Retain the story of each handover across [Earth and Moon shifts](earth.md). | The crews see the next job and the result of earlier work. |
| Expedition | One mission across visits. Record the suit and rover, chosen landing zone, trajectory version, initial state, last processed event, capability labels, elapsed mission time, pace changes and arrival status. | A returning crew can resume a real-time coast at home after the museum closes. |
| Object and changes | Current assembly, position, orientation, occupants, owner, loan and revision, with dated moves, edits and pickups. | The game publishes the visible state. It keeps control credentials and private history separate. |
| Contribution | A [shared challenge or design](contributions.md), its parent version, permitted uses, test results and chosen credit. | Participants can follow the outcome. The creator decides whether to share a copy or allow edits. |
| Exhibition entry | A selected build, caption, place, date, permission and link to its current status. | A curator and the public, with the builder's opt-in. |

For the first gallery, pair a sourced Apollo 11 equipment record with a label that reads **Visitor build · Relay mast · Still here**. A visitor can go to the mast, hear the signal and follow it to the shelter. After pickup, the label can say **Collected**. An approved historical view can show what used to stand there. The live map should have no duplicate.

The museum need not publish visitor identities, precise itineraries or a chat archive to tell this story. Keep real visit data and return credentials out of GitHub. Agree on retention, deletion, reporting, moderation and recovery procedures before collecting real visits.

## Try to break the promise

- **An abrupt disconnect.** Mark the last confirmed positions as saved during play. If the connection drops, show any unsaved progress. Close an abandoned visit after a timeout and restore the last confirmed state on return.
- **Two people reach for one rover.** If the owner packs up while a loan is being accepted, allow only one change to take effect. Refresh the other view and explain why. Retrying a pickup must never produce a second rover.
- **The service restarts.** Restore the visit history and the current world from backup. Check that the mast still works, the rover is in inventory and the shelter still belongs to B.
- **A launch area fills up.** Offer nearby free ground and a way to filter crowded views. Preserve every parked position. Give stewards a documented way to handle abuse without silently clearing old settlements.

The hardest choice for a first exhibition is recovery. Would a family understand what the return pass protects, how to keep it safe and how to come back? Try that handover with a paper ticket before settling on an account system.

[Next · Which project owns what?](layers.md)
