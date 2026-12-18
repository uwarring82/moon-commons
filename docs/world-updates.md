# What arrived since your last visit?

[Moon Commons](../README.md) · Design proposal · Sources checked 18 December 2026

Imagine watching a spacecraft head towards the Moon from mission control. You return after the weekend. Its orbit line ends, a new lander appears on the map and someone has organised a drive to a nearby viewpoint. Open the lander to see who reported touchdown, how its position was established and what information is still missing.

**The real mission and the visitors' expedition share a map.** They have separate histories. A delayed launch changes the mission board. It never advances a visitor's supply flight. Discovering a real relay in orbit gives crews something to observe. Using it for game communications requires a separate scenario with stated coverage and access assumptions.

## What should drive each view?

| Visitor question | Public source or tool | How the game should use it |
| --- | --- | --- |
| What does Earth look like today? | [Earth Phases and its GOES imagery](https://github.com/uwarring82/earth-phases/tree/ba6d54d5d38704d185f5e3191201e64559b17eeb#live-earth) | Pair the dated observation with Moon Twin's calculated view at the same instant. Show the age of the image. |
| What is the solar wind doing? | [NOAA solar wind](https://www.spaceweather.gov/products/solar-wind) through [Moon Twin's observation streams](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/docs/observation-streams.md) | Show measurements at the observing spacecraft. Inferring conditions at the landing site would need a separate, tested model. |
| What just entered Earth orbit? | CelesTrak's [satellite catalogue](https://celestrak.org/satcat/satcat-format.php) and [orbital elements](https://celestrak.org/NORAD/documentation/gp-data-formats.php) | Identify new objects from catalogue changes. For supported Earth orbits, calculate estimated positions with SGP4 from the dated elements. Label predictions and stop drawing a current track when its inputs expire. |
| Where is a lunar orbiter, and when might we see it? | Mission releases and [NASA SPICE](https://naif.jpl.nasa.gov/naif/spiceconcept.html) navigation files | Calculate a track and sight lines only within documented coverage. Distinguish planned motion from reconstructed flight. If only orbit insertion is confirmed, show the event and leave the position unknown. |
| Where will the Sun and Earth appear? | Moon Twin's sky model and [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html) | Check directions, distances and eclipse times against saved reference calculations using the same observer, time scale and frame. Use the local terrain to check whether a ridge blocks the view. |
| Can our shipment reach the destination? | [NASA General Mission Analysis Tool](https://software.nasa.gov/software/GSC-19640-1) | Prepare and compare example trajectories offline. Save the vehicle assumptions, manoeuvres, timing and model version for the [flight simulator](flight.md). Keep these scenarios separate from tracking real missions. |
| What reached the lunar surface? | [Mission index](https://science.nasa.gov/moon/missions/), operator reports, orbital imagery and [Moon Twin's surface records](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/docs/missions.md) | Check the outcome, then place a marker at the precision the evidence supports. A reported landing area can appear before exact coordinates or a model of the hardware are available. |

Label each claim **Observed**, **Reported**, **Calculated**, **Simulated** or **Visitor-built**. A single card may have several labels. A reported landing can have an observed position and a purely illustrative 3D shape.

## Try a radio call

Ask two visitors to send a short test signal from an Earth station to a lunar crew and back. Let them predict the reply time first. Calculate the path between the actual stations at the chosen epoch. For a first estimate, divide each leg's distance by the speed of light and add the travel times. Display relay processing, crew response and any wait for contact separately. A slow museum internet connection should never count as a measurement of lunar distance.

Repeat with a crew at Chang’e 4. The Moon blocks the direct path. Can the visitors find a relay with a clear view of both ends? Show which sections rely on recorded orbits and which use an assumed relay. Queue the call if no route is available. Compare the calculated light travel time with a [Horizons reference](https://ssd.jpl.nasa.gov/horizons/manual.html) only when the endpoints and time conventions match.

## How an update reaches the map

1. **Look for changes.** Compare public catalogues with the previous edition. Follow agency and operator notices around expected launches, orbital insertions, deployments, landings, impacts and re-entries. Accept [source tips from visitors](https://github.com/uwarring82/moon-commons/issues/new?template=04-mission-update.md). Some missions publish information late or never release a trajectory.
2. **Match the hardware.** Keep one identity per physical object, with its agency, catalogue and navigation identifiers where available. Link a separated rover to its lander, with a record of its own. Match repeated reports to the same event. Keep uncertain matches for review.
3. **Check the evidence.** Record the event or observation time, publication time and retrieval time separately. Preserve the original time scale, coordinate frame, central body, units, uncertainty, source, version and reuse terms. Mark absent values unknown. Check the planned destination against the actual outcome.
4. **Publish a dated change.** Refresh routine measurements automatically after quality checks. Ask a curator to review a new identity, disputed outcome or change that affects playable terrain. Keep the previous edition available. Let a visitor compare **What we knew then** with **Best reconstruction today**.
5. **Protect existing work.** Real objects are read-only. If a new survey puts a lander under a visitor's shelter, show both layers separately and flag the overlap. Preserve the shelter's identity, coordinates, contents and ownership. Preview a move for the owner to approve. Reverting a science update leaves all visitor records intact.

Keep physical presence, operating status and last contact separate. Loss of signal can leave the status unknown. Only evidence of a departure, destruction or another relevant event should change the physical record. A correction supersedes the earlier claim and keeps its source available for replay.

## A first museum replay

Trace **Blue Ghost Mission 1** through four pieces of evidence. Moon Twin already lists [Blue Ghost 1 in its surface catalogue](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/data/missions/surface-events.csv). The [NASA CLPS archive](https://naif.jpl.nasa.gov/pub/naif/pds/pds4/clps/clps_spice/document/spiceds_v003.html) identifies the lander as BGM-1, NAIF ID `-2711`, and documents gaps in attitude data.

| Event time in UTC | What visitors should see |
| --- | --- |
| 14 February 2025, 01:51 | The [operator's lunar orbit insertion burn](https://fireflyspace.com/news/blue-ghost-mission-1-live-updates/) begins. The operator gives 13 February in US Central Standard Time. Show the orbit after confirmation. |
| 2 March, 08:34 | [NASA reports touchdown](https://www.nasa.gov/news-release/touchdown-carrying-nasa-science-fireflys-blue-ghost-lands-on-moon/) in Mare Crisium. End the airborne track and update the same object. |
| 2 March, later that day | [LRO images the lander](https://www.nasa.gov/image-article/nasas-lunar-reconnaissance-orbiter-views-blue-ghost-on-moons-surface/). The linked NASA article is dated 25 March. The catalogue places the lander at 18.562° N, 61.810° E. Attach that evidence when available and preserve its precision limits. |
| 16 March, about 23:15 | [Firefly records the last data received](https://fireflyspace.com/news/blue-ghost-mission-1-live-updates/). End the active communications display. Keep the lander on the Moon. |

**Try it out of order.** Read the touchdown report twice, then the earlier orbit report. There should be one landed object and a replayable orbit history. Hide the image source and verify that a visitor can still find the landing report. An image taken on 2 March must never appear as a source published on that day solely because of its capture time.

## Freshness and failure

Use one shared service to check for updates. Give browsers the same reviewed edition and calculate intermediate frames locally. Avoid sending a request to an external provider for every visitor or frame.

- Carry forward Moon Twin's five-minute solar-wind refresh and 15-minute freshness limit, and Earth Phases' ten-minute image checks and one-hour warning. Age data from the observation time. Refetching an old sample cannot make it fresh.
- Follow [CelesTrak's usage policy](https://celestrak.org/usage-policy.php). Fetch only changed products, at most once per two hours for ordinary GP elements. Start with a daily catalogue check. Use the CSV format with full catalogue identifiers. Catalogue publication can lag a launch.
- Review lunar mission notices daily, with closer checks around scheduled milestones where the source permits. Revisit unresolved locations when new imagery or navigation files arrive. An expected arrival time passing creates a question for the duty crew, never an automatic landing.
- Use Horizons as a reference calculation outside the browser. Follow [JPL's API policy](https://ssd-api.jpl.nasa.gov/doc/index.php) on caching, identifying the client, serial requests and backing off after errors. Check for model or data version changes before adopting results.
- During an outage, show the last verified edition with its date, flag gaps and offer a replay. Suspend predictions beyond their supported interval. Keep the workshop and visitor history usable. Store the source and model versions with each visit so a later correction can be explained.
