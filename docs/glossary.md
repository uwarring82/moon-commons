# Glossary

[Moon Commons](../README.md) · How the design pages use their words · [What is settled?](decisions.md)

This page records how the pages use each term today. Where usage is loose, the note says so and points to the open decision. A definition here settles nothing by itself.

## People

| Term | Meaning in these pages | Note |
| --- | --- | --- |
| **Visitor** | A person using the game, at a museum kiosk or at home. | A visitor needs no account and no GitHub login. |
| **Crew** | The visitor or group acting together in the story: "Crew A", "another crew", "the lunar crew". | Used about 60 times and never defined. A crew may be one person, a family at one table or whoever holds one return pass. [D-05](decisions.md) |
| **Owner** | Whoever may move, lend, alter or collect an object. | The pages do not yet say whether an owner is a person, a crew, a pass or a character. [D-05](decisions.md) |
| **Character** | The fictional person a visitor plays, with an age, roles, skills and possessions. | Also called a **figure**. Its age is fictional. A visitor's real age is never collected. |
| **Astronaut** | A character as it appears on the lunar surface, with a suit and a position. | Called an **avatar** once, where it marks a paused excursion. Prefer **astronaut** for the surface figure and **character** for the record behind it. |
| **Curator** | The person who selects and dates exhibition stories and checks public submissions. | |
| **Steward** | The person who handles abuse and raises cleaned-up examples for developers. | Named in two places. The role has no stated powers yet. [D-14](decisions.md) |
| **Support team** | The staff who read Command Center reports. Also the **reviewer** and the **inbox owner**. | Nobody is named. [D-02](decisions.md), [D-12](decisions.md) |
| **Maintainer** | The person who accepts changes to these pages and to a project's rules. | |

## Records

| Term | Meaning in these pages | Note |
| --- | --- | --- |
| **Visit** | One session, from entry to exit or timeout. It has an ID, a start and an end. | A visit with no builds still counts. |
| **Expedition** | One mission across several visits: suit, rover, landing zone, flights and arrival. | |
| **Object** | Anything with its own identity and position in the world: an astronaut, a rover, a mast, a shelter, a parcel. | Identity never depends on the files used to draw it. |
| **Build** | An assembly a visitor made from the kit. | A **blueprint** is a shared design. A placed build is one object made from it. |
| **Software build** | A particular playable version, identified by its release label. | **What's new** groups changes and feedback by this identifier. |
| **Loan** | An owner's offer to let one named crew drive a rover, with a stated end. | A loan gives no right to dismantle, lend again or collect. |
| **Pickup** | The owner collecting an object into a private inventory. Also **collect**. | It ends the object's public presence. |
| **Return pass** | The private means by which a visitor resumes an expedition on another device. | Called a "one-time claim code" in one place, yet used repeatedly. [D-15](decisions.md) |
| **Receipt** | The number shown after a report is saved. | A receipt confirms delivery. Release 1 publishes answers by software build and has no private threads. |
| **Edition** | A dated, reviewed set of sources and versions that the game uses together. | |
| **Lunar address** | Latitude, east longitude, frame, surface offset, orientation and terrain revision. | Never a screen pixel or a mesh. |

## Places and services

| Term | Meaning in these pages | Note |
| --- | --- | --- |
| **Kiosk** | A shared museum device. Its access clears on exit or inactivity. | |
| **Command Center** | The control for sending a test signal, reporting a problem or suggesting an improvement. | The report channel is real and private. It works when the simulated radio does not. |
| **Shared world** | The one Moon that every visitor sees, on the shared clock. | |
| **World service** | The service that accepts changes and resolves conflicting actions. | [D-08](decisions.md) |
| **Landing region** | One of four entrances: Apollo 11, Chang’e 4, Chandrayaan-3, Luna 17. | A **landing zone** or **patch** is the spot a visitor picks inside a region. |
| **Practice course** | The small test area used in [First Signal](first-signal.md). | [D-10](decisions.md) |
| **Moon Twin** | The separate project that holds measured terrain, the sky model and mission evidence. | [Which project owns what?](layers.md) |

## Clocks

| Term | Meaning in these pages |
| --- | --- |
| **Shared world time** | The one timeline for inventories, deliveries, contact and lighting. |
| **Personal flight time** | A visitor's own outbound journey, which they may accelerate. |
| **Practice epoch** | The fixed instant used to light First Signal. Driving does not advance the shared world. |
| **Observation time** | The moment an image was captured or a comparison was calculated. |

[What keeps running while you are away?](earth.md#what-keeps-running-while-you-are-away)

## Labels

| Set | Labels | Used for |
| --- | --- | --- |
| Evidence | **Observed**, **Reported**, **Calculated**, **Simulated**, **Visitor-built** | Any claim on the map or timeline. One card may carry several. |
| Capability | **Flown**, **In development**, **Game assumption**, **Unknown** | Any equipment or step in a [flight plan](flight.md). |
| Decision | **Open**, **Proposed**, **Agreed** | Record **Tested on paper** independently of the decision. [What is settled?](decisions.md) |
