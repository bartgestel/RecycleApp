# 05 Management and control

Back to [overview](00-overview.md). Previous: [04 Realisation](04-realisation.md). Next: [06 Professional standard](06-professional-standard.md).

## Evidence available

| Artefact | Where | Status |
|---|---|---|
| Build plan in 8 steps | [`design/PROMPT.md`](../design/PROMPT.md) section 11 | Available |
| Acceptance criteria (used as Definition of Done) | [`design/PROMPT.md`](../design/PROMPT.md) section 12 | Available |
| Git history: one commit per step, parallel branches, PR | [Commits](https://github.com/bartgestel/recycleapp/commits/claude/project-thread-bavnn5), [PR #1](https://github.com/bartgestel/recycleapp/pull/1) | Available |
| Design rounds with dates | Design canvas (made 30 Nov 2026), activities doc (25 Nov 2026) | Available, not in repo |
| Handover material | [`design/README.md`](../design/README.md) (design handoff), app READMEs, PR #1 | Available |
| Communication log | Project chat with the build agent (17 Dec 2026) | Available, not exported |
| Planning or backlog board | | MISSING |
| Sprint goals and retrospectives | | MISSING |
| CI pipeline | | MISSING |
| Code review by a person | | MISSING |
| Demos with feedback notes | | MISSING |
| Meeting notes (teacher, client) | | MISSING |

---

## E1 Planning the build

### What
The build was planned as 8 steps, each ending in a commit with typecheck, lint and tests passing.

### Why
Small, working steps keep the app running at every point and make it easy to see where something broke.

### How
Steps from PROMPT.md section 11, with the commit that finished each (Expo):

| Step | Scope | Commit |
|---|---|---|
| 1 | Setup, tokens, fonts, base components, gallery | [`ccb24fe`](https://github.com/bartgestel/recycleapp/commit/ccb24fe) |
| 2 | Domain types, economy rules with tests, mock repositories | [`da98247`](https://github.com/bartgestel/recycleapp/commit/da98247) |
| 3 | Core loop: Map, Station, Check in, Hand-in, Crew, Quests | [`a65a634`](https://github.com/bartgestel/recycleapp/commit/a65a634) |
| 4 | Wallet and Summary | [`c5e86c6`](https://github.com/bartgestel/recycleapp/commit/c5e86c6) |
| 5 | Travel and Pack list | [`6c938b6`](https://github.com/bartgestel/recycleapp/commit/6c938b6) |
| 6 | Lineup, Act, Activities, Chess | [`91346ce`](https://github.com/bartgestel/recycleapp/commit/91346ce) |
| 7 | Staff mode with offline queue, Organizer | [`4ff6c88`](https://github.com/bartgestel/recycleapp/commit/4ff6c88) |
| 8 | Polish, dev menu, assumptions | [`3fcc534`](https://github.com/bartgestel/recycleapp/commit/3fcc534) |

After step 3, steps 4 to 7 ran in parallel on separate branches and were merged back.

### Result
The Expo build went from first to last commit between 01:14 and 01:47 UTC on 17 Dec 2026. The Flutter rebuild followed the same day.
TODO: a planning for the whole semester (weeks, phases, deadlines), and a backlog board (for example GitHub Projects) with user stories.

### Conclusion
The build was well planned, but the project as a whole was not: there is no planning that shows research, design, testing and build in time. TODO: retro on this.

---

## E2 Quality practices

### What
A Definition of Done and checks per step.

### Why
"Done" has to be checkable, not a feeling.

### How
Definition of Done, taken from the acceptance criteria (PROMPT.md section 12):
- All 20 screens match the PNGs at 390 x 844.
- Every link in the navigation graph works, the tab bar highlights the right tab.
- Core loop works end to end: Map, Station, Hand-in, Tickets +1, Crew +1 bag.
- Check-in shows on Crew and on the Map.
- Staff offline queue passes its tests.
- Typecheck, lint and tests pass.
- No em dashes anywhere.

### Result
Each item maps to a test or a visual comparison (see [04 Realisation, E4](04-realisation.md#e4-test-evidence) and [03 Design, E4](03-design.md#e4-from-design-to-build-fidelity-check)).
TODO: CI that runs the checks on every push, and a human code review on PR #1.

### Conclusion
TODO

---

## E3 Sprint goals and retrospectives

TODO: sprint goals and a short retro per sprint (what went well, what not, what I change). One honest retro point from the project already: the framework was changed after the first full build, which cost a rebuild.

---

## E4 Demos and feedback

TODO: demo moments (to teacher, peers, a festival organizer) with date, what was shown and feedback notes.

---

## E5 Communication log

| Date | With | Subject | Outcome |
|---|---|---|---|
| 25 Nov 2026 | AI assistant | Activities module and APIs | Advice doc |
| 30 Nov 2026 | AI assistant | Design rounds 1 to 5 | Q4 Sky handoff |
| 17 Dec 2026 | AI build agent | Build of 20 screens in Expo | 86 tests, branch `claude/project-thread-bavnn5` |
| 17 Dec 2026 | AI build agent | Rebuild in Flutter | 54 tests, PR #1 |
| TODO | Teacher | TODO | TODO |

---

## E6 Handover material

- **Design handoff:** [`design/README.md`](../design/README.md), PNGs, HTML, tokens, build prompt.
- **Developer handover:** Flutter [`README.md`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/README.md) (run, structure, conventions, build settings, NFC, queue, assumptions).
- **Open decisions for whoever continues:** backend hosting, Apple developer team for NFC on iPhone, a `main` branch as PR base.

---

## Feedback log

| Feedback received | From whom | What I did with it |
|---|---|---|
| TODO | TODO | TODO |
