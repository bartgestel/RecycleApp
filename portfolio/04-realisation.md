# 04 Realisation

Back to [overview](00-overview.md). Previous: [03 Design](03-design.md). Next: [05 Management and control](05-management-and-control.md).

## Evidence available

| Artefact | Where | Status |
|---|---|---|
| Flutter app, 20 screens (current version) | Branch [`claude/project-thread-95l4tj`](https://github.com/bartgestel/recycleapp/tree/claude/project-thread-95l4tj), [PR #1](https://github.com/bartgestel/recycleapp/pull/1) | Available |
| Expo / React Native app, 20 screens (first version) | Branch [`claude/project-thread-bavnn5`](https://github.com/bartgestel/recycleapp/tree/claude/project-thread-bavnn5) | Available |
| NFC reader (mock and native) | Flutter `lib/data/providers/nfc*.dart`, Android manifest, iOS `Info.plist` and entitlements | Available, not tested on a device |
| Offline staff queue with sync | Flutter [`lib/features/staff/queue/`](https://github.com/bartgestel/recycleapp/tree/claude/project-thread-95l4tj/lib/features/staff/queue) | Available |
| Automated tests: 54 in Flutter, 86 in Expo | Flutter [`test/`](https://github.com/bartgestel/recycleapp/tree/claude/project-thread-95l4tj/test), Expo `src/**/__tests__` | Available |
| Lint configs | Flutter [`analysis_options.yaml`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/analysis_options.yaml), Expo [`eslint.config.js`](../eslint.config.js), [`.prettierrc`](../.prettierrc) | Available |
| Developer README | Flutter [`README.md`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/README.md), Expo [`README.md`](../README.md) | Available |
| Decision log (assumptions) | README "Assumptions" section, E8 below | Available |
| Functional backend | | MISSING (mock backend only) |
| Test on a real phone (device test) | | MISSING |
| Demo video or live device demo | | MISSING |
| CI pipeline | | MISSING |
| My own coding contribution, described | | MISSING (all commits are by the AI agent) |

---

## E1 Working app

### What
A working Flutter app with all 20 designed screens, running on mock data, plus an earlier Expo version.

### Why
A clickable design does not show that the offline queue, the economy rules or NFC really work. A working app does.

### How
- The design handoff ([`design/`](../design/README.md)) was given to an AI coding agent (Claude Code) with the build prompt [`design/PROMPT.md`](../design/PROMPT.md).
- The Expo build ran in 8 steps with a commit per step ([`ccb24fe`](https://github.com/bartgestel/recycleapp/commit/ccb24fe) to [`3fcc534`](https://github.com/bartgestel/recycleapp/commit/3fcc534)), split over five parallel branches (core loop, wallet, travel, lineup, staff) that were merged back.
- I then asked for Flutter. The Flutter rebuild is 5 commits ([`9a4880e`](https://github.com/bartgestel/recycleapp/commit/9a4880e) to [`929e8e0`](https://github.com/bartgestel/recycleapp/commit/929e8e0)).
- Stack: Flutter 3.50 / Dart 3.14, Riverpod 3, go_router, nfc_manager 4, shared_preferences, connectivity_plus, http, Lucide icons, Outfit font bundled.

TODO: describe what I did myself in the build: which parts I wrote, reviewed, changed or tested by hand. Add the AI-use statement required by Fontys.

### Result
- All 20 screens, the full navigation graph, and a hidden dev menu (long press the Map title) for staff mode, organizer and gallery.
- Runs with `flutter run -d chrome` and on Android or iPhone.
- TODO: screenshots of the Flutter app on a phone.

### Conclusion
Working from a precise handoff (tokens, PNGs, HTML, a navigation graph) made a pixel-faithful build possible in hours. The honest weak point for this learning outcome: the code is AI-generated, so I need to show my own understanding, for example by explaining the offline queue and making a change to it myself. TODO.

---

## E2 Mobile hardware: NFC bracelet

### What
The bracelet tap is read with NFC.

### Why
Visitors already wear an NFC bracelet. Using it means no login, no QR code and no phone needed at the station for staff scans.

### How
- `NfcReader` interface with `MockNfcReader` (simulated tap after 600ms) and `NativeNfcReader` (real read).
- The native reader polls ISO 14443 and ISO 15693, reads the tag UID on Android (`NfcTagAndroid`) and iPhone (`MiFareIos`, `Iso15693Ios`, `Iso7816Ios`), and formats it as upper-case hex, for example `04A1B2C3`.
- Switched on with `--dart-define=REAL_NFC=true`. Web and phones without NFC fall back to the mock.
- Android: `android.permission.NFC`, and `android.hardware.nfc` marked not required. iPhone: `NFCReaderUsageDescription` "Tap your festival bracelet to hand in bags and earn tickets." plus `Runner.entitlements`.

### Result
Code and platform setup are done. TODO: test on a real Android phone with a real tag or bracelet. iPhone needs an Apple developer team to sign the NFC entitlement (open decision).

### Conclusion
Only the UID is read, nothing is written to the bracelet. That keeps it simple and private. TODO: record a short video of a real tap.

---

## E3 Data collection and use

### What
What data the app collects and how it is used.

### Why
Every hand-in has to count once, for the right bracelet, team and station, and the organizer needs totals.

### How
- A **hand-in** stores: client UUID, bracelet id, station id, item type, time, synced flag.
- The **wallet** is keyed on the bracelet id.
- A **check-in** stores user, meet point, time and expiry (2 hours).
- The **organizer** sees totals per team, waste type and station and can export a CSV ([`organizer_data.dart`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/lib/features/organizer/organizer_data.dart), tested in `test/features/organizer_report_test.dart`).
- **Weather** comes live from Open-Meteo inside the 16-day window, validated before use.

### Result
The data supports the three goals: rewards for the visitor, a team score, and a waste report for the organizer. TODO: real data from a test.

### Conclusion
See [06 Professional standard, E4](06-professional-standard.md#e4-ethics-and-privacy) for what this means for privacy.

---

## E4 Test evidence

### What
Automated tests on three levels: unit, widget (UI) and an integration-style walk through the core loop.

### Why
The riskiest logic is the money-like part: tickets, Munten and the offline queue. A bug there means double rewards or lost hand-ins.

### How
Flutter test files and counts:

| File | Tests | Covers |
|---|---|---|
| `test/domain/rules_test.dart` | 10 | Rewards per item, affordability, check-in expiry, dedupe, festival time zone |
| `test/staff/hand_in_queue_test.dart` | 10 | Offline save, credit on reconnect, no double count, crash between submit and save, restart |
| `test/staff/auto_sync_test.dart` | 6 | Backoff (2s doubling, max 1 min), flapping signal, restart |
| `test/data/mock_backend_test.dart` | 5 | Credits, idempotency, claims, check-ins |
| `test/data/providers_test.dart` | 6 | Open-Meteo window, schema rejection, backend transit |
| `test/features/logic_test.dart` | 10 | Weather summary, plan home, lineup grouping, labels |
| `test/features/organizer_report_test.dart` | 2 | Totals and CSV quoting |
| `test/widgets/core_loop_test.dart` | 2 | Hand-in adds a ticket and team bag; check-in shows on Crew and Map |
| `test/widgets/staff_test.dart` | 3 | Offline staff confirm then sync; organizer; dev menu |
| **Total** | **54** | |

The Expo version has 86 tests in 18 files.

### Result
All 54 Flutter tests passed at the time of [PR #1](https://github.com/bartgestel/recycleapp/pull/1) (as reported in the project chat on 17 Dec 2026). Widget tests also found layout bugs that were fixed ([`975e7f1`](https://github.com/bartgestel/recycleapp/commit/975e7f1) "Tests, stricter lints and layout fixes found by widget tests").
TODO: a device test on a real phone (NFC, offline, sunlight). TODO: a test run screenshot or CI log.

### Conclusion
The offline queue is the best-tested part. Device testing is missing completely, and that is where NFC and real connectivity would fail.

---

## E5 Security and privacy

### What
How the app handles storage, authentication and permissions.

### Why
The app links a physical bracelet to rewards, so a copied id or a leaked key would be abused.

### How
- **API keys** never ship in the app. NS and 9292 go through the festival backend at `API_URL`.
- **Validation:** every external response is checked against a schema before use (test `rejects a response that does not match the schema`).
- **Local storage:** visitor choices (saved acts, pack list) and the staff queue are stored as JSON in `shared_preferences`, not encrypted.
- **Permissions:** NFC only, optional on Android. No location permission, because friends check in at a meet point instead of sharing live location.
- **Authentication:** none. Login was out of scope; the bracelet is linked on site.

### Result
TODO: risks to fix before a real release: anyone with an NFC reader can read a bracelet UID, so the backend must not trust the UID alone; staff mode needs a login; the staff queue should be encrypted at rest.

### Conclusion
Leaving out location was the strongest privacy choice and it came from the design, not from code. Security for staff mode is the biggest open gap.

---

## E6 Code quality

### What
Structure, linting and Git history.

### Why
Small files with one job are easier to review and test.

### How
- **Structure:** `theme/`, `ui/`, `domain/` (pure, unit tested), `data/`, `state/`, `navigation/`, `features/<area>/`.
- **Lint:** `flutter_lints` plus strict casts and raw types, and rules such as `avoid_dynamic_calls`, `unawaited_futures`, `prefer_final_locals`. Expo: ESLint with `no-explicit-any` as error, Prettier, strict TypeScript.
- **Copy rules** checked across the repo: sentence case, no emoji, no em dash.
- **Git:** one commit per build step, five feature branches merged into one, Flutter in its own PR.

### Result
`flutter analyze` and the tests pass at the PR. TODO: no CI, so this is not checked on every push.

### Conclusion
TODO: add a GitHub Actions workflow that runs `flutter analyze` and `flutter test`.

---

## E7 Developer README

The Flutter [`README.md`](https://github.com/bartgestel/recycleapp/blob/claude/project-thread-95l4tj/README.md) covers how to run and check the app, folder structure, conventions, build settings (`API_URL`, `FESTIVAL_START`, `REAL_CLOCK`, `REAL_NFC`), NFC setup, the offline queue and assumptions. TODO: a demo video link.

---

## E8 Technical decision log

| # | Decision | Alternatives rejected | Why | Where |
|---|---|---|---|---|
| 1 | Flutter for the final app | Expo (first build), native | TODO: my reason | Project chat 17 Dec 2026, PR #1 |
| 2 | Every data source behind an interface with a mock | Call APIs straight from screens | App runs and is testable without backend or hardware | `lib/data/interfaces.dart` |
| 3 | Hand-in id is a client UUID, sync is idempotent | Server-generated ids | Offline staff phones can resend safely | `rules.dart`, queue tests |
| 4 | Staff queue in `shared_preferences` as JSON | SQLite (used in Expo) | TODO: reason | `queue_storage.dart` |
| 5 | Meet-point check-in for 2 hours | Live location | Privacy, battery, calm | Design round 3, `CheckIn` |
| 6 | API keys on a backend | Keys in the app | Keys in an app can be extracted | README, activities doc |
| 7 | Open-Meteo live only within 16 days | Always call | Forecast does not exist further out | `weather.dart` |
| 8 | Demo clock fixed at Saturday 17:20 | Device clock | Mock data matches the designs | README, `REAL_CLOCK` |
| 9 | Visitor station flow records a trash bag | Ask the item every time | Most common case, fewer taps; staff pick exact type | README assumptions |
| 10 | PNG wins over prompt text when they differ | Follow the text | The PNG is the tested design | README assumptions |

---

## Feedback log

| Feedback received | From whom | What I did with it |
|---|---|---|
| "you didnt use flutter?" | Me, after reviewing the first build | Asked for the Flutter rebuild |
| Open decisions: backend hosting, Apple developer team for iPhone NFC, `main` branch | AI build agent, 17 Dec 2026 | TODO |
| TODO: review of the code by a teacher or peer | TODO | TODO |
