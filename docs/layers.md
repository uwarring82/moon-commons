# Which project owns what?

[Moon Commons](../README.md) · Design discussion

[Propose a change or contribute a test](../CONTRIBUTING.md)

The museum wants to answer **What was here?** A returning player wants to know **Where is my rover now?** Both can use the same lunar address. Their answers come from different records.

## Proposed dependencies

![Moon Commons selects evidence and inputs for play. The proposed world service, museum gallery and Command Center each have separate responsibilities.](figures/layers.svg)

The existing repositories are Moon Twin, Earth Phases, Game Labs and this design project. The table proposes how they could work together and where new repositories might help.

| Layer | What it provides to Moon Commons | Who decides what changes? |
| --- | --- | --- |
| [Moon Twin](https://github.com/uwarring82/moon-twin) | Versioned site references, global relief, local surveys, sky and mission evidence with credits and limits. | Moon Twin maintains the science. Game events stay in the play world. |
| [Earth Phases](https://github.com/uwarring82/earth-phases) | Dated satellite views and a link into Moon Twin at the same instant for [daily comparisons](earth.md). | Earth Phases identifies the observation and its age. Moon Commons uses the time and source reference in the daily log. |
| Public observations and mission updates | [Source records, estimated orbits and dated changes](world-updates.md) for mission control and the museum. | Moon Twin maintains lunar evidence. Moon Commons selects an edition for play, records the sources used and keeps visitor objects independent. |
| Reusable browser controls | Touch, optional phone tilt, keyboard and gamepad inputs expressed as actions. Accessible prompts and remapping. | A shared project could maintain device support with [Game Labs](https://github.com/uwarring82/game-labs). Each game assigns meaning to actions. |
| Brick building | A kit edition, parts and connections, assembly instructions and usable seats, wheels and sockets. | Kit maintainers [map physical builds to game equipment](building-table.md). The world keeps each placed copy's identity independently of its visual model. |
| Mission planning | A [flight plan](flight.md) links suits, landing zones, rover payloads, launch opportunities and flight events to dated sources and assumptions. | Moon Commons selects a scenario. The world service handles entry to the shared surface once per expedition. |
| Shared world | Visits, character growth, stock on Earth and the Moon, shipments, permissions, locations, discovery, signals, loans and pickups. | The world service accepts changes and resolves conflicting actions. Browsers and exhibits read the confirmed result. |
| [Command Center](first-signal.md) | Selectable prompts, optional text, a receipt for each saved report and **What's new** for each release. | A designated reviewer handles reports privately and publishes a summary of changes. Simulated radio conditions have no effect on access to help. |
| Museum exhibition | Curated records, accessible labels, tours and links to places and builds. | Curators select and date stories. A label gives no permission to edit the featured object. |
| Moon Commons | Connects these layers into a browser visit. Defines travel, vehicle behaviour, settlement rules and the editions that work together. | The game selects compatible releases and checks that old visits still resolve. |

Keep the game, its world rules and the first exhibition together during design. Split the building or museum layer when another project needs it or its curators need independent releases. A separately operated world service can still share this repository. A public code repository is a poor place to store live visitor records.

Keep the public source connections reusable across games and exhibitions. Each should return dated values with units, coverage, uncertainty, source and reuse terms. Put the rules for turning a predicted pass into a visitor challenge in Moon Commons. Compare new calculations with [Moon Twin's benchmarks](https://github.com/uwarring82/moon-twin/tree/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/benchmarks) before changing an existing scene.

## The controls deserve a separate test

[Game Labs already plans shared phone support](https://github.com/uwarring82/game-labs/tree/6834592d83d5a12498ca84cae8500457cbbf78d1#layout). Test one common controls design against its Marble Lab and a lunar rover before deciding whether to publish a standalone repository or a package in Game Labs. A standalone library would let both projects choose their upgrade dates. It also needs someone to maintain compatibility and test devices across games.

| Intent | Phone browser | Keyboard | Gamepad |
| --- | --- | --- | --- |
| Move | Drag a thumb control, optionally tilt | WASD or arrows | Left stick |
| Look | Drag the view | Remappable look keys | Right stick |
| Interact | Tap the named action | E | Primary face button |
| Back | On-screen back button | Escape | Secondary face button |

What happens when **Look** moves from the flight chart to the spacecraft, or from the terrain section to the rover seat? [Where am I looking from?](first-person-views.md) compares the two ideas and proposes a spoken walkthrough.

Consider a visitor pressing **Interact** beside a parked rover. The library reports the action and supplies the right button hint. The game offers **Inspect** to a passer-by, **Drive** to a borrower and **Pick up** to the owner. The world checks permission again when the action arrives.

The reusable part handles calibration, dead zones, focus, remapping and stopping input when a controller disconnects. The same tilt can steer a rover or tip a marble board. Test either game with motion permission denied. A phone paired to a separate museum screen would need a temporary pairing session and a reliable handover at closing time. Leave that as a separate choice from playing directly on a phone.

## One lunar address throughout the journey

Use the [four current site references](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/README.md#explore-four-landing-sites) as regions for the preflight landing selector. Preserve the chosen landing coordinates separately from the historical reference. The proposed activities below are fiction.

| Gateway | Invitation to play | What the exhibit should explain |
| --- | --- | --- |
| [Apollo 11](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/data/sites/apollo11/manifest.json) | Start a trail outside the historical display. | The documented equipment and the crew's new mast have different histories. |
| [Chang’e 4](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/data/sites/change-4/manifest.json) | Join a far-side relay chain. | The fictional radio network has its own rules. |
| [Chandrayaan-3](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/data/sites/chandrayaan-3/manifest.json) | Compare two paths for a cargo run. | The local terrain survey predates the landing. |
| [Luna 17](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/data/sites/luna-17/manifest.json) | Organise a long traverse with supply stops. | The regional grid cannot resolve historical rover tracks. |

**Let visitors cross the survey edge.** Moon Twin's [global grid](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/docs/terrain.md) has roughly 7.6 km spacing at the equator. Between detailed surveys, use that broad shape with reproducible, clearly labelled game scenery for close driving. Let players switch to a route map for long trips, choose a destination and resume driving at any point. Mark a region explored only where a crew has actually travelled in the game. A planned route alone reveals nothing.

**Keep two map keys.** One reports the terrain source and resolution, including invented detail. The other shows where game crews have been. A well surveyed site can be unvisited. A busy settlement can sit on coarse relief. A radio signal can invite visitors into unexplored territory without revealing the entire route.

**Keep the address when the map improves.** Record latitude, east longitude, coordinate frame, surface-relative offset, orientation and terrain revision. Retain the original local reference where a survey has its own height datum. A rover's brick layout and its location on the Moon use different units. Store the scale with the build. Never use a screen pixel or a particular terrain mesh as the permanent address.

Try a terrain upgrade under the parked rover. Keep the horizontal address and preview its position on the new surface. If a better survey would bury the rover or split a settlement, retain the previous placement for review and record any agreed move. A revised map should never erase a visit.

## Follow one signal across repositories

1. A builder selects **Shelter needed** on the mast. The world saves the signal with the mast's identity and position. Start public rover broadcasts with a few translated calls and replies that also work without sound. Keep these calls separate from private reports to Command Center. [D-02](decisions.md) defers voice and private follow-up threads to a later release. Open conversations between crews would need their own moderation plan.
2. The gallery links that signal to a place and an approved visitor story. It can separately link to a dated mission record and, where available, a technical or cultural interpretation following [Moon Twin's roadmap](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/docs/roadmap.md). Each link keeps its source, revision, date, curator and reuse terms.
3. If an interpretation is unavailable, the route and mast still work. If the world service is offline, show the last confirmed state and clearly mark it read-only. When the mast is collected, stop broadcasting and retain the visit record.

For each future edition, record the exact upstream revisions, product identifiers, transforms, credits, kit version and compatible controls and world versions. The links above pin the sources reviewed for this proposal. Consult the [site playbook](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/docs/site-playbook.md) and [reuse notes](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/docs/reuse.html) before distributing any assets. The public design currently links to those sources.

[Back to the closing-time test](visits.md)
