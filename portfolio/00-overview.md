# Festival recycle app: portfolio overview (MA-MAD1)

## Context

This is my second individual case for MA-MAD1: a sustainability app for a music festival. Visitors hand in a full trash bag, a bag of cans or a portable ashtray at a recycle station, tap their NFC festival bracelet, and earn lottery tickets and Munten (festival currency). Visitors are split into equal teams with a shared recycle goal, and there are separate screens for station staff and for the organizer.

## How this project was made (read this first)

- The designs were made in five rounds on a design canvas (Claude design artifact "Festival Recycle App: Concept Mockups", [link, private](https://claude.ai/artifact/8YACuW8FmCe5Kp4mktGbyV)).
- The final designs were exported as a handoff: [`design/`](../design/README.md) with 20 PNG screens, static HTML, [`design-tokens.ts`](../design/design-tokens.ts) and a build prompt ([`design/PROMPT.md`](../design/PROMPT.md)).
- The app was built by an AI coding agent (Claude Code) from that handoff, first in React Native / Expo, then rebuilt in Flutter at my request. All commits in the repo are authored by "Claude".
- TODO: describe my own role in my words (what I decided, wrote, reviewed and tested myself) and add the AI-use statement Fontys asks for.

## Process

### Analysis
TODO: there is no research document for this case in the repo yet (no DOT research, interviews, survey or stakeholder map). The only written analysis is the activities and API advice doc from 25 Nov 2026. See [01-analysis.md](01-analysis.md).

### Concepts
Round 1 had three screens (map, team challenge, staff station mode). Round 2 explored five directions for the key screen: Calm, Night, Quests, Wallet, Race. See [01-analysis.md](01-analysis.md#e4-ideation-five-design-directions).

### Design
Round 3 compared five designs on the same three screens, two of them new from feedback (Clear, Meetup). Round 4 did five visual takes on Quests. Round 5 is the full 20-screen app in the chosen Q4 Sky style. See [03-design.md](03-design.md).

### Build
Expo build on 17 Dec 2026 (01:14 to 01:47 UTC, 24 commits, 86 tests), Flutter rebuild the same day (5 commits, 54 tests, [PR #1](https://github.com/bartgestel/recycleapp/pull/1)). See [04-realisation.md](04-realisation.md).

### Testing
Automated tests exist (unit, widget, offline queue). TODO: no user tests, usability tests or SUS scores exist yet. This is the biggest gap. See [03-design.md](03-design.md#e6-user-tests-and-usability).

## Still to do

1. User tests with festival visitors (at least two rounds) and a SUS score per round.
2. DOT research for this case, a stakeholder map and personas based on that research.
3. Analysis of real-world (non-digital) recycling solutions at festivals.
4. A real backend and a test on a phone with a real NFC bracelet.
5. Planning, retrospectives and feedback notes from teachers.

## Files

| File | Learning outcome |
|---|---|
| [01-analysis.md](01-analysis.md) | Analysis |
| [02-advice.md](02-advice.md) | Advice |
| [03-design.md](03-design.md) | Design |
| [04-realisation.md](04-realisation.md) | Realisation |
| [05-management-and-control.md](05-management-and-control.md) | Management and control |
| [06-professional-standard.md](06-professional-standard.md) | Professional standard |
| [07-personal-leadership.md](07-personal-leadership.md) | Personal leadership |
