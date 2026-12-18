# Help shape Moon Commons

[About the project](README.md) · [Contributions through play](docs/contributions.md) · [What is settled?](docs/decisions.md) · [Glossary](docs/glossary.md) · [Open issues](https://github.com/uwarring82/moon-commons/issues)

Moon Commons is in design. You can contribute now by describing something you would like to do, trying a paper exercise, checking evidence or improving a page. No programming experience is needed. You can also [drive the local practice rover](first-signal/README.md).

For the [first playable release](docs/first-signal.md), try acting out a report with two people. One selects **Control does nothing** and adds a note about a stuck antenna. The other plays Command Center and gives a receipt. Can they reproduce the issue and write a **What's new** entry that helps everyone try the fix? Use a fictional example if you share the result on GitHub.

## Pick a starting point

| I would like to… | Try this | Share it |
| --- | --- | --- |
| Create a mission or change a rule | Try the [folding antenna challenge](docs/contributions.md) with three people. Where did someone get stuck? | [Visitor idea or playtest](https://github.com/uwarring82/moon-commons/issues/new?template=01-visitor-idea.md) |
| Help with science, history, language or accessibility | Check one [flight claim](docs/flight.md), translate a radio call or suggest how to convey it without sound. | [Correction or improvement](https://github.com/uwarring82/moon-commons/issues/new?template=02-improvement.md) |
| Report new hardware or a correction | Use the [Blue Ghost example](docs/world-updates.md) to distinguish the event time, publication date and source of a position. | [Mission update](https://github.com/uwarring82/moon-commons/issues/new?template=04-mission-update.md) |
| Work on the technology | Sketch how a keyboard, phone and gamepad would all let a visitor fold the mast. What happens if a device disconnects? | [Development proposal](https://github.com/uwarring82/moon-commons/issues/new?template=03-development.md) |

You can also [start with a blank issue](https://github.com/uwarring82/moon-commons/issues/new). If someone has already raised the idea, add an example or a test result to that conversation. A short contribution in your own words is welcome.

**GitHub submissions are public.** Use invented examples and share only material you can publish. Leave out personal information, return codes, private messages, raw visit logs and identifiable photos of visitors. Describe a museum session in terms of what happened to the build. Ask before sharing another person's work.

## Propose a change to a page

1. Open a page in this repository and use the edit button, or work on a branch in your own fork.
2. Keep the change focused. Explain the visitor's experience in plain language. For a factual correction, link to the original source and say what remains uncertain.
3. Preview the page, follow the changed links and walk through an example. Say what you checked and what still needs testing.
4. Open a pull request against `uwarring82/moon-commons` on `main`. Link a related issue if one exists. Small edits can go straight to a pull request.

## For developers

Help define the behaviour and tests before each new feature. A good proposal can be as short as **When a visitor reconnects after confirming delivery twice, the depot should contain one parcel.** Explain how to reproduce the situation and what would prove the rule holds.

Use the [repository map](docs/layers.md) to identify the project responsible. Changes to gameplay, equipment permissions, mission pacing and saves belong here. A correction to a measured terrain product belongs with [Moon Twin](https://github.com/uwarring82/moon-twin). A proposed change shared across games should include a second example, such as a control used in [Game Labs](https://github.com/uwarring82/game-labs). Link related discussions instead of copying source data between projects.

The official game will remain free and ad-free. We want reusable technology to be available for commercial as well as noncommercial use. The project has yet to select licences for software and creative work. Please propose code dependencies, third-party models and media by link with their terms so they can be reviewed before inclusion.

## What makes a proposal ready?

Maintainers can use these questions in review. Contributors can answer the ones that matter to their change.

- Can the next visitor understand what to do, including with another input device or language?
- Does a returning crew still have its possessions, location, privacy and credit?
- Can someone repeat the example and tell which parts are observed, simulated or assumed?

Keep the outcome with the issue or pull request, and update its row in the [decision log](docs/decisions.md). Explain what changed, what needs another test or why an idea was set aside. Feedback on the decision is welcome. Treat the person who found the problem with the same respect as the person who solved it.
