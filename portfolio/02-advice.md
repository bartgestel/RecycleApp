# 02 Advice

Back to [overview](00-overview.md). Previous: [01 Analysis](01-analysis.md). Next: [03 Design](03-design.md).

## Evidence available

| Artefact | Where | Status |
|---|---|---|
| UI/UX direction advice (calm, high contrast, big targets) | [`design/PROMPT.md`](../design/PROMPT.md) sections 1, 4 and 10 | Available |
| Activities module and API advice with scope advice | Claude doc "Festival App: Activities and Tournaments Module" ([link, private](https://claude.ai/artifact/1NBczcrqvzTLy8c31fiFVD)) | Available, not in repo |
| Framework comparison in practice: Expo build and Flutter build of the same 20 screens | Expo: branch [`claude/project-thread-bavnn5`](https://github.com/bartgestel/recycleapp/tree/claude/project-thread-bavnn5). Flutter: branch [`claude/project-thread-95l4tj`](https://github.com/bartgestel/recycleapp/tree/claude/project-thread-95l4tj), [PR #1](https://github.com/bartgestel/recycleapp/pull/1) | Available |
| NFC proof of concept in code (reader behind an interface, mock and native) | Flutter: [`lib/data/providers/nfc_native.dart`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/lib/data/providers/nfc_native.dart), [`nfc.dart`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/lib/data/providers/nfc.dart) | Available, not tested on a phone |
| NFC test on a real phone with a real bracelet or tag | | MISSING |
| "Tag Link Maker" tool (UUID link per NFC card) | Claude artifact ([link, private](https://claude.ai/artifact/Mv6wQofdjonYCTFgiCP3Xb)), made Oct 2026 | TODO: confirm if this was an NFC experiment for this case |
| Backend proof of concept | | MISSING (only mock backend) |
| Written native vs hybrid comparison with sources | This file, E2 (draft) | Partly, needs sources |
| Design advice based on user tests | | MISSING |
| Advice on research or methodology | | MISSING |

---

## E1 Advice on UI/UX direction

### What
I set the UI/UX rules for the app, based on how and where it is used.

### Why
A festival visitor uses the app for seconds at a time, standing, outside, often in bright sun, sometimes in the dark, and often while holding something. A busy or subtle interface fails there. I rejected:
- the **Race** concept as the main style: most energy, but the canvas note calls it "least calm";
- a **quest list on the start screen**: it was the "busiest of the five" concepts, so quests moved into Crew;
- **live location sharing** for friends: replaced by checking in at a meet point for 2 hours, which shares less data.

### How
The rules are written down in the build prompt, so every screen follows them:
- Every touch target at least 44 x 44, text contrast at least 4.5:1 (PROMPT.md section 4).
- Text is `#111` on every colour, white text only on ink buttons.
- No emoji, icons only from one icon set (Lucide).
- Text scales up to 130% without clipping, reduced motion respected, the only motion is a 120ms press scale (section 10).
- Sentence case, plain words.

### Result
The rules are implemented in the Flutter app: text scale is capped at 130% in [`lib/app.dart`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/lib/app.dart) and the press scale is skipped when the system asks for reduced motion ([`lib/ui/pressable_scale.dart`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/lib/ui/pressable_scale.dart)).
TODO: check the contrast ratios with a tool and record the numbers.

### Conclusion
Writing the rules as numbers (44 px, 4.5:1, 130%) made them testable. What I still need is proof from real visitors that "calm" works for them. TODO: test outside in daylight.

---

## E2 Native vs hybrid: framework advice

### What
I compared building natively (Kotlin and Swift) with cross-platform options (Flutter, React Native with Expo, PWA), and the app was actually built twice: first in Expo, then in Flutter.

### Why
The app must run on both Android and iPhone, read an NFC bracelet, and work offline for staff. Those three needs decide the framework.

### How
Comparison based on what the two builds showed. TODO: add sources and my own weighing per criterion.

| Criterion | Native (Kotlin + Swift) | Flutter | React Native / Expo | PWA |
|---|---|---|---|---|
| One codebase for Android and iPhone | No, two apps | Yes | Yes | Yes |
| NFC bracelet read | Full access | `nfc_manager` package, used in this project | `react-native-nfc-manager`, needs a dev build, not Expo Go (repo README) | TODO: check Web NFC support per browser and on iPhone |
| Offline staff queue | Yes | Yes, built with `shared_preferences` | Yes, built with `expo-sqlite` | TODO |
| Fits my skills | TODO | TODO | JavaScript and TypeScript, my main languages | JavaScript and TypeScript |
| Pixel-faithful custom style (borders, hard shadows) | Yes | Yes | Yes | Yes |
| iPhone NFC setup | Entitlement | Entitlement and an Apple developer team to sign it (Flutter README) | Same | TODO |

### Result
- The **Expo build** was made first because the build prompt asked for React Native and TypeScript: all 20 screens, 86 tests, 24 commits on 17 Dec 2026.
- I then chose **Flutter** and asked for a rebuild ("i do want flutter", project chat, 17 Dec 2026 14:46 UTC). The Flutter version has all 20 screens and 54 tests ([PR #1](https://github.com/bartgestel/recycleapp/pull/1)).
- **Recommendation:** Flutter. TODO: write my reason in my own words (course requirement, NFC package, performance, learning goal).

### Conclusion
Having the same app in two frameworks is a strong comparison, but I made the framework choice after the first build instead of before it. That cost a full rebuild. Next time I decide the framework in the advice phase and write the reasons down first.

---

## E3 Proof of concepts for risky choices

### What
The three risky parts are NFC, the offline staff queue and the backend.

### Why
If the bracelet cannot be read, or staff lose hand-ins without signal, the core idea fails.

### How
- **NFC:** the reader is hidden behind an `NfcReader` interface with two versions. `MockNfcReader` simulates a tap after 600ms so the app runs anywhere. `NativeNfcReader` reads the tag UID with `nfc_manager` (ISO 14443 and ISO 15693) and turns it into a hex id. It is switched on with `--dart-define=REAL_NFC=true`. Android declares NFC as optional so the app still installs without it; iOS has `NFCReaderUsageDescription`.
- **Offline queue:** see [04 Realisation, E4](04-realisation.md#e4-test-evidence). 16 tests cover offline confirm, reconnect, double sync, a crash between submit and save, and restart.
- **Backend:** only a mock backend exists ([`lib/data/mock/mock_backend.dart`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/lib/data/mock/mock_backend.dart)). The build prompt suggests Hono with Postgres or SQLite.

### Result
- NFC: code done. TODO: test on a real Android phone with a real tag, record a video, note the read time.
- Offline queue: proven in automated tests.
- Backend: TODO, not started.

### Conclusion
The interface plus mock approach let the whole app be built and tested without hardware. The danger is that the real NFC path is the least tested part. A PoC only counts once it runs on a device.

---

## E4 Advice on APIs and scope (activities module)

### What
I wrote an advice doc (25 Nov 2026) on adding activities and tournaments, and on which external APIs to use.

### Why
A recycling feature alone gives people little reason to open the app again. A program with tournaments does, and each visit shows team progress and rewards (doc, "Why add activities").

### How
- One generic **activity** model with a type (tournament, workshop, open contest) so the organizer app can create any of them without new code.
- APIs compared per purpose: NS Reisinformatie (key needed), 9292 (approval needed), Open-Meteo (no key, CC BY 4.0, 16 days ahead), Challonge or start.gg, Lichess (optional), iCal, Firebase Cloud Messaging.
- Risks named: 9292 forbids use without approval, so NS is the fallback; API keys stay on a backend; Open-Meteo shows "forecast not available yet" outside 16 days.

### Result
The scope advice was "one fully working tournament type plus simple sign-up activities". The app has an Activities screen and a Chess knockout screen, NS and 9292 are behind a `TransitProvider` interface (mock now), and Open-Meteo is called live only within the 16-day window (Flutter [`lib/data/providers/weather.dart`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/lib/data/providers/weather.dart), tested in `test/data/providers_test.dart`).

### Conclusion
Checking API terms early saved trouble: 9292 would have blocked a release. TODO: move this doc into the repo as Markdown.

---

## E5 Design advice based on user tests

TODO: no user tests have been done yet, so there is no test-based design advice. After the first test round, write: what users struggled with, what I advise to change, and which change was made. See [03 Design, E6](03-design.md#e6-user-tests-and-usability).

## E6 Advice on research and methodology

TODO: advice on which research methods fit this case (for example field observation at a festival, a short survey, a hallway test of the hand-in flow) and why.

---

## Feedback log

| Feedback received | From whom | What I did with it |
|---|---|---|
| Asked why the app was not built in Flutter, and asked for Flutter | Me, in the project chat (17 Dec 2026) | The app was rebuilt in Flutter on branch `claude/project-thread-95l4tj` |
| Three open decisions after the build: backend hosting, Apple developer team for iPhone NFC, a `main` branch | AI build agent (project chat, 17 Dec 2026) | TODO |
| TODO | TODO: teacher or peer | TODO |
