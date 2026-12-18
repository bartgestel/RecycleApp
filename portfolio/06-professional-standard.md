# 06 Professional standard

Back to [overview](00-overview.md). Previous: [05 Management and control](05-management-and-control.md). Next: [07 Personal leadership](07-personal-leadership.md).

## Evidence available

| Artefact | Where | Status |
|---|---|---|
| Measurable acceptance criteria | [`design/PROMPT.md`](../design/PROMPT.md) section 12 | Available |
| Decision log (design and technical) | [03 Design, E3](03-design.md#e3-iterations-from-five-directions-to-one-app), [04 Realisation, E8](04-realisation.md#e8-technical-decision-log) | Available |
| Accessibility rules | [`design/PROMPT.md`](../design/PROMPT.md) sections 4 and 10 | Available |
| API terms check (Open-Meteo licence, 9292 approval) | Activities doc ([link, private](https://claude.ai/artifact/1NBczcrqvzTLy8c31fiFVD)) | Available, not in repo |
| Developer report | Flutter [`README.md`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/README.md), [PR #1](https://github.com/bartgestel/recycleapp/pull/1) | Available |
| Project plan with measurable goals for the whole case | | MISSING |
| Chosen method (Scrum, Design Thinking, ...) and how applied | | MISSING |
| Stakeholder involvement (real people) | | MISSING |
| Privacy assessment (GDPR) and consent flow | | MISSING |
| Short report for teachers and for a client | | MISSING |

---

## E1 Project plan and measurable goals

### What
TODO: a project plan for the case with goal, scope, planning, risks and measurable goals.

### Why
TODO

### How
The build already has measurable goals (PROMPT.md section 12), for example "core loop works end to end" and "staff offline queue passes its tests". TODO: add goals for the user side, for example "8 of 10 visitors hand in a bag without help" or "SUS score above 70".

### Result
TODO

### Conclusion
TODO

---

## E2 Method

TODO: name the method I used and show how. What the project shows: an iterative design process in five rounds where each round narrowed the options (see [03 Design, E3](03-design.md#e3-iterations-from-five-directions-to-one-app)), then a step-by-step build with a commit and checks per step.

---

## E3 Applied research across phases

| Phase | Research done | Evidence |
|---|---|---|
| Analysis | TODO | MISSING |
| Concept | Five directions and five concepts compared side by side | Design canvas rounds 2 and 3 |
| Design | API terms and limits checked | Activities doc |
| Build | Design vs build comparison; automated tests | `portfolio/assets/cmp-*.png`, `test/` |
| Test | TODO: user tests | MISSING |

---

## E4 Ethics and privacy

### What
Privacy choices around the NFC bracelet and friend check-in.

### Why
A bracelet id links a person to where and when they were at the festival. That is personal data under the GDPR.

### How
Choices already in the design and code:
- **Data minimisation:** only the bracelet UID is read, nothing is written to it. A hand-in stores bracelet, station, item and time, nothing more.
- **No live location:** friends see a meet point you chose, and it expires after 2 hours (`check-ins expire after 2 hours` test).
- **No account, no login:** the bracelet is linked on site, so the app does not collect name or email.
- **No location permission** is asked.

### Result
TODO: a short GDPR check: legal basis, retention period (when are hand-ins and check-ins deleted after the festival), who can see the organizer export, and a consent step when the bracelet is linked.
TODO: the draw for prizes (lottery) may need rules under Dutch law. Check this.

### Conclusion
The design avoided the most sensitive data (location) from the start. What is missing is the paperwork and the consent moment.

---

## E5 Intercultural aspects and accessibility

### What
How the app works for a mixed festival crowd.

### Why
Festival visitors differ in language, age, eyesight and familiarity with apps, and they use the app in bad conditions (sun, dark, rush).

### How
- **Language:** UI is in English, localization is out of scope for now (PROMPT.md section 13). The festival currency keeps its Dutch name "Munten". TODO: decide if Dutch is needed for this audience.
- **Icons:** one icon set (Lucide), no emoji, so icons look the same on every phone.
- **Colour:** dark text `#111` on every colour, contrast at least 4.5:1, 3px borders so shapes are clear without relying on colour.
- **Accessibility:** touch targets at least 44 x 44, text scales to 130%, screen reader labels on every control, toggles expose their state, reduced motion respected.
- **Copy:** sentence case and plain words.

### Result
These rules are implemented in both builds. TODO: test with a screen reader, test with a visitor who does not read English well, and measure contrast.

### Conclusion
TODO

---

## E6 Sustainability

### What
The app's own goal is sustainability: less festival waste.

### Why
TODO: the size of the problem with a source.

### How
- **Environmental:** rewards per hand-in (trash bag, bag of cans, ashtray), a fresh bag at every station, team goal of 200 bags, organizer totals per waste type.
- **Social:** equal-size teams work toward a shared goal, so recycling becomes a group effort; the activities module brings people together.
- **Digital:** TODO.

### Result
The post-event Summary screen shows personal stats, team result and the festival total. TODO: a way to measure real impact (kilograms, compared with a festival without the app).

### Conclusion
TODO

---

## E7 Reports for different audiences

| Audience | Report | Status |
|---|---|---|
| Developers | Flutter README, PR #1 | Available |
| Teachers | This portfolio | In progress |
| Client (festival organizer) | TODO: a one-page summary with the problem, the solution, the cost and the open decisions | MISSING |

---

## Feedback log

| Feedback received | From whom | What I did with it |
|---|---|---|
| TODO | TODO | TODO |
