# 03 Design

Back to [overview](00-overview.md). Previous: [02 Advice](02-advice.md). Next: [04 Realisation](04-realisation.md).

## Evidence available

| Artefact | Where | Status |
|---|---|---|
| Problem statement and principle | [`design/PROMPT.md`](../design/PROMPT.md) section 1 | Available |
| User flow (navigation graph of 20 screens) | [`design/PROMPT.md`](../design/PROMPT.md) section 5, diagram in E2 below | Available |
| Five design rounds (low-fi directions to full hi-fi app) | Design canvas "Festival Recycle App: Concept Mockups" ([link, private](https://claude.ai/artifact/8YACuW8FmCe5Kp4mktGbyV)) | Available, not in repo |
| Final hi-fi screens (20, at 2x) | [`design/screens/`](../design/screens/) | Available |
| Clickable static prototype | [`design/html/App-Map.html`](../design/html/App-Map.html) (open in a browser) | Available |
| Style guide and design tokens | [`design/design-tokens.ts`](../design/design-tokens.ts), E7 below | Available |
| Component library and gallery | Expo [`src/ui/`](../src/ui/), Flutter [`lib/ui/`](https://github.com/bartgestel/recycleapp/tree/claude/project-thread-95l4tj/lib/ui), gallery route `/dev/gallery` | Available |
| Design vs build comparison | [`assets/cmp-TravelHome.png`](assets/cmp-TravelHome.png), [`cmp-TravelTo.png`](assets/cmp-TravelTo.png), [`cmp-Packing.png`](assets/cmp-Packing.png), [`wallet-screens.png`](assets/wallet-screens.png) | Available |
| Data model, architecture, API design | E8 below, from the code | Available |
| Storyboard or scenarios | | MISSING |
| Personas based on real research | | MISSING |
| Journey maps | | MISSING |
| User test results per iteration | | MISSING |
| Heuristic evaluation | | MISSING |
| Task success rates and SUS scores | | MISSING |
| Exported screenshots of rounds 1 to 4 | `portfolio/assets/` | MISSING |

---

## E1 Problem statement and audience

### What
One problem statement that every design round was checked against.

### Why
Without one fixed principle, five rounds of designs drift in all directions.

### How
From [`design/PROMPT.md`](../design/PROMPT.md): a festival companion that makes recycling easy and rewarding. *"Calm, clear, almost no friction. People use it for seconds at a time, outdoors, in sunlight. High contrast, big touch targets, few steps."*
Audience: festival visitors (main), station staff, the organizer. See [01 Analysis, E1](01-analysis.md#e1-problem-description-audience-and-stakeholders).

### Result
The principle shows up in concrete design rules: no login or onboarding (the bracelet is linked on site), one tap of the bracelet to hand in, 44 px touch targets, 4.5:1 contrast.

### Conclusion
TODO: personas built on real interviews would make "the visitor" concrete. Right now the audience is my own picture of a festival visitor.

---

## E2 Interaction narrative: the core loop and user flow

### What
I designed the core loop and the navigation between all 20 screens.

### Why
The hand-in has to be quick enough that a visitor does it on the way to the next act. Every extra step loses people.

### How
**Core loop scenario** (from the screen descriptions in PROMPT.md):
1. On the **Map**, the visitor sees the nearest open stations and queue times.
2. They open a **Station**: what you can hand in, the reward for each, three steps.
3. At the station they tap "I am here, tap bracelet".
4. **Hand-in** shows success: what was handed in, the reward, "Take a fresh bag", and team progress.
5. **Tickets** show the new ticket, **Crew** shows +1 bag for the team.

**User flow** (navigation graph from the HTML prototype links, tab bar left out):

```mermaid
flowchart LR
  Map --> Station --> HandIn
  Map --> CheckIn --> Crew
  HandIn --> Map
  HandIn --> Tickets
  Crew <--> Quests
  Tickets <--> Munten <--> Rewards
  TravelTo <--> TravelHome
  TravelTo --> Packing
  Lineup --> Act
  Lineup <--> Activities --> Chess
  StaffScan --> StaffStation
```

### Result
The core loop is 3 taps from the start screen to a ticket. The automated test `a hand-in at a station adds a ticket and a team bag` ([`test/widgets/core_loop_test.dart`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/test/widgets/core_loop_test.dart)) walks this exact path.
TODO: a storyboard (drawn) of a visitor's festival day, and 2 or 3 written scenarios.

### Conclusion
Designing the flow from the HTML links meant the prototype and the flow diagram could never disagree. TODO: time real visitors on this loop.

---

## E3 Iterations: from five directions to one app

### What
Five design rounds on one canvas, each with a clear question.

### Why
I wanted each round to answer one question, instead of polishing one design.

### How

| Round | Question | What was made | Outcome |
|---|---|---|---|
| 1 | What are the key screens? | Map, Team challenge, Staff station mode | Three roles confirmed: visitor, team, staff |
| 2 | Which feel fits? | Key screen in five directions: Calm, Night, Quests, Wallet, Race | Quests, Wallet, Race continue |
| 3 | Which concept works across screens? | Five concepts on the same three screens (Home, Map, Crew). Two new ones from feedback: Clear and Meetup | Quests look, Clear principles, Meetup check-in combined |
| 4 | Which visual take on Quests? | Five takes on four screens (Map, Wallet, Travel, Lineup): Q1 Sunny, Q2 Bubble, Q3 Mint, Q4 Sky, Q5 Sticker | Q4 Sky chosen |
| 5 | Does it hold for the whole app? | Q4 Sky, 20 clickable screens in four groups | Final handoff in [`design/`](../design/README.md) |

**Round 4 options** (canvas notes, shortened):

| Variant | Look | Key ideas |
|---|---|---|
| Q1 Sunny | Yellow with green, blue and pink | Framed map with station card, bracelet card wallet |
| Q2 Bubble | Pink and lilac, very round | Full-screen map with bottom sheet, ticket stub wallet |
| Q3 Mint | Mint with coral, sharp corners, deep shadows | Departure board travel, time grid lineup |
| **Q4 Sky** | **Light blue with yellow** | **"The calmest of the five, most searchable." Search-first map, tabbed wallet, trip planner, Now / Next / Later lineup** |
| Q5 Sticker | White dotted paper, tilted stickers | Sticker callouts on the map, poster lineup |

### Result
Q4 Sky was chosen because it is the calmest and most searchable of the five, which matches the principle in E1. The rejected variants were more playful (Bubble, Sticker) or more graphic (Mint) but busier.
Notable changes from round 3 to round 5:
- Quests moved off the start screen into Crew.
- Live location was replaced by a 2-hour check-in at a meet point.
- Travel, Lineup and Activities were added (rounds 4 and 5), following the activities advice in [02 Advice, E4](02-advice.md#e4-advice-on-apis-and-scope-activities-module).

TODO: export one screenshot per round into `portfolio/assets/` and add them here side by side.
TODO: the reason in my own words why Q4 Sky won over Q1 Sunny.

### Conclusion
Keeping the same screens across variants (round 3: same three screens, round 4: same four) made the comparison fair. The weak point: every choice was made by me and on feedback, not by testing with visitors. Next time each round ends with a short test, not only my judgment.

---

## E4 From design to build: fidelity check

### What
The built screens were compared side by side with the design PNGs.

### Why
A design only counts if the build matches it. Small drift (spacing, icons) adds up.

### How
Screens were built, rendered at 390 x 844 and placed next to the PNG. Left is the design, right is the build.

![Travel home: design left, build right](assets/cmp-TravelHome.png)

More: [`cmp-TravelTo.png`](assets/cmp-TravelTo.png), [`cmp-Packing.png`](assets/cmp-Packing.png), [`wallet-screens.png`](assets/wallet-screens.png).

### Result
Differences found and fixed in commits:
- Trip change rows and departure pill alignment ([`62cd0ae`](https://github.com/bartgestel/recycleapp/commit/62cd0ae)).
- Pills in rows and headers ([`41ac10c`](https://github.com/bartgestel/recycleapp/commit/41ac10c)).
- The wallet screenshot shows a React warning toast at the bottom ("React does not recognize the ..."). It came from passing an unknown prop to the icon library and was fixed in [`d0e4dfe`](https://github.com/bartgestel/recycleapp/commit/d0e4dfe).
- The build adds a source line, "Times from NS and 9292. Weather by Open-Meteo.", that the design did not have (README assumptions).

### Conclusion
Side-by-side images find problems that tests do not. TODO: make the same comparison for all 20 Flutter screens.

---

## E5 Personas and journey maps

TODO: no personas or journey maps exist yet. They must come from real research (see [01 Analysis, E2](01-analysis.md#e2-research-with-dot-methods)). Suggested: one visitor persona, one staff persona, one journey map of a visitor's festival day from arrival to travel home.

---

## E6 User tests and usability

This is my weakest area and there is no evidence for it yet.

### What
TODO: at least two test rounds (for example on the round 3 concepts and on the round 5 prototype).

### Why
TODO

### How
Suggested setup, to fill in once done:
- Tasks: "hand in a bag and find your new ticket", "check in at Big Tree", "find when to leave for the train home".
- Measure per task: success (yes, with help, no), time, errors.
- SUS questionnaire after each session.
- A heuristic evaluation (Nielsen's 10 heuristics) of the Q4 Sky prototype before testing.

### Result
TODO: table per round with participants, task success, SUS score, top 3 problems.

### Conclusion
TODO: what changed in the design because of the tests. Link the change to a commit.

---

## E7 Style guide: Q4 Sky

### What
A style guide as code tokens, used by both builds.

### Why
Tokens in one file mean the design and both apps cannot drift apart. The build rule is "never hard-code colours or sizes in components".

### How
Source: [`design/design-tokens.ts`](../design/design-tokens.ts). Flutter copy: [`lib/theme/tokens.dart`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/lib/theme/tokens.dart).

**Colours**

| Token | Hex | Use |
|---|---|---|
| bg | `#C9E4FF` | Screen background (light blue) |
| ink | `#111111` | Text, borders, hard shadows, primary buttons |
| yellow | `#FFE066` | Active tab, hero cards |
| mint | `#8EF0B0` | Success, "On time", done |
| pink | `#FF9CC8` | Accent |
| orange | `#FFAA6B` | Team Orange, warnings, NOW pill |

**Type: Outfit** (500, 700, 800)

| Style | Size / weight | Use |
|---|---|---|
| h1 | 32 / 800 | Screen titles |
| hero | 44 / 800 | Big numbers ("23 min", balances) |
| h3 | 18 / 800 | Section titles |
| bodyStrong | 16 / 700 | Row titles |
| body | 14 / 500 | Body text |
| tiny | 12 / 700 | Tab labels |

**Shape:** 3px ink border on every card, button and chip. Hard 4px offset shadow, no blur. Radii: card 22, button 18, chip 16. Side padding 20, tab bar 72 high, touch target 44 minimum. Motion: press scale 0.98 for 120ms.

**Components** (Expo [`src/ui/`](../src/ui/), Flutter [`lib/ui/`](https://github.com/bartgestel/recycleapp/tree/claude/project-thread-95l4tj/lib/ui)): Screen, Header, Card, Pill, Chip, Segmented, Button, ProgressBar, Row, AvatarRow, HeartToggle, BraceletBand, CheckboxRow, StatTile, TabBar, StaffTabBar, StationMap, state views. All shown on the hidden `/dev/gallery` route.

### Result
Both apps import the same values. The "no em dash" and "sentence case" copy rules are also part of the guide.

### Conclusion
Neo-brutal borders give strong contrast in sunlight for free. TODO: test whether the light blue background stays readable outside.

---

## E8 Software design: data model, architecture, API design

### What
The data model, layers and interfaces of the app.

### Why
The app must run on mock data now and on a real backend later, without changing screens.

### How

**Architecture** (Flutter, same layers in Expo):

```mermaid
flowchart TB
  UI["features/ screens"] --> State["state/ Riverpod providers"]
  State --> IF["data/interfaces.dart"]
  IF --> Mock["data/mock (seed data)"]
  IF --> Real["Real: festival backend at API_URL (TODO)"]
  IF --> Weather["Open-Meteo (live within 16 days)"]
  IF --> NFC["NfcReader: mock or nfc_manager"]
  Staff["features/staff/queue"] --> IF
```

**Data model** (from [`lib/domain/types.dart`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/lib/domain/types.dart), main entities):

```mermaid
erDiagram
  VISITOR ||--|| BRACELET : wears
  BRACELET ||--o{ HAND_IN : "tapped for"
  STATION ||--o{ HAND_IN : receives
  VISITOR }o--|| TEAM : "member of"
  VISITOR ||--o| CHECK_IN : "has (2h)"
  MEET_POINT ||--o{ CHECK_IN : at
  BRACELET ||--|| WALLET : "keys"
  WALLET ||--o{ TRANSACTION : history
  REWARD }o--o{ WALLET : "claimed from"
  HAND_IN { string id "client UUID" string braceletId string stationId string item datetime at bool synced }
  TEAM { string name int bags int goal }
  STATION { string name bool open int queueMinutes }
```

**API design** (repository interfaces in [`lib/data/interfaces.dart`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/lib/data/interfaces.dart)): `FestivalRepo`, `WalletRepo`, `HandInRepo` (idempotent by `HandIn.id`), `CheckInRepo`, `WeatherProvider`, `TransitProvider`, `TournamentProvider`, `NfcReader`.

**Economy rules** ([`lib/domain/rules.dart`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/lib/domain/rules.dart)): trash bag +1 ticket, ashtray +1 ticket, bag of cans +5 Munten, every hand-in +1 team bag. Free drink 5 Munten, 10% off next year 6 tickets, hoodie 10 tickets, mystery prize 8 tickets.

### Result
Screens only read providers, providers only call interfaces. Swapping mock for real is one file (`lib/state/repos.dart`).
TODO: a REST endpoint list for the real backend (routes, request and response).

### Conclusion
The idempotent hand-in id is the most important design decision: a staff phone that syncs twice never gives double tickets. TODO: the backend design.

---

## Feedback log

| Feedback received | From whom | What I did with it |
|---|---|---|
| Calm, high contrast, almost no friction; check in at a meet point instead of live location (canvas round 3 notes) | TODO: who | Added Clear and Meetup in round 3; both shaped Q4 Sky |
| Quests should not be on the start screen | TODO: who | Quests moved into Crew (round 5) |
| TODO: user test feedback | TODO | TODO |
