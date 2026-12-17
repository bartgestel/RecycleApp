# Festival Recycle App

A festival companion that makes recycling easy and rewarding. Built with Flutter (Dart), Riverpod and go_router. The designs live in `design/` (PNG screens, static HTML, `design-tokens.ts`).

## Run it

Needs Flutter 3.50 or newer.

```bash
flutter pub get
flutter run -d chrome     # fastest way to compare against design/screens
flutter run               # Android or iPhone (NFC is simulated unless REAL_NFC is set)
```

Checks:

```bash
flutter analyze
flutter test
dart format -l 120 lib test
```

Hidden entries: long press the Map title (or open `/#/dev` on web) for the dev menu with the component gallery, staff mode, organizer overview and post-event summary. Visitors never see a link to it.

## Folder structure

```
lib/
  main.dart             Starts the app: shared preferences, provider scope, staff background sync
  app.dart              MaterialApp, theme, text scale capped at 130%
  theme/                Tokens from design/design-tokens.ts and the type scale (Outfit, bundled)
  ui/                   Shared widgets: AppCard, AppButton, Pill, AppChip, Segmented, ListRow, Header,
                        BottomBar, ProgressBar, StationMap, state views, icons and custom glyphs
  domain/               Types, economy rules, festival time and demo clock (pure, unit tested)
  data/                 Repository interfaces, mock backend and seed data, Open-Meteo, transit, NFC
  state/                Riverpod providers: wiring (repos.dart), queries, actions, persisted visitor state
  navigation/           Routes, tab definitions
  features/<area>/      Screens and screen-specific pieces (map, station, crew, wallet, travel, lineup,
                        staff, organizer, dev)
test/                   Unit tests (domain, data, staff queue) and widget tests (core loop, staff, organizer)
```

## Conventions

- Colors, radii, spacing and type sizes come from `lib/theme/`. Never hard-code them in screens.
- Screens use `AppScreen`, `Header`, `AppCard` and `ListRow` from `lib/ui/ui.dart`. Cards get their hard shadow from `AppCard`.
- Screens only read Riverpod providers in `lib/state/`, which call the interfaces in `lib/data/interfaces.dart`. Swap a mock for a real backend in `lib/state/repos.dart`.
- Mock data in `lib/data/mock/seed.dart` matches the designs. The demo clock is fixed at festival Saturday 17:20 (`lib/domain/clock.dart`).
- Copy is sentence case, plain words, no emoji and never an em dash.
- Accessibility: every control has a label and role, toggles expose checked or selected state, progress bars expose their value, text scales to 130%, and the only motion is a 120ms press scale that is skipped when the system asks for reduced motion.

## Build settings

Pass these with `--dart-define=NAME=value`.

| Name             | Purpose                                                                                                   |
| ---------------- | --------------------------------------------------------------------------------------------------------- |
| `API_URL`        | Festival backend. NS and 9292 calls go through it so keys never ship. Unset means mock data.              |
| `FESTIVAL_START` | First festival day (default `2027-07-16`). Open-Meteo is called live when the festival is within 16 days. |
| `REAL_CLOCK`     | `true` uses the device clock instead of the demo time.                                                    |
| `REAL_NFC`       | `true` reads real bracelets with `nfc_manager` on a phone.                                                |

Weather data by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0).

## NFC

The app reads the bracelet UID through `lib/data/providers/nfc_native.dart`. Android has the NFC permission (optional feature). iOS has `NFCReaderUsageDescription` and `ios/Runner/Runner.entitlements`; turn on the Near Field Communication Tag Reading capability for the Runner target in Xcode so the entitlement is signed in. Web and phones without NFC fall back to the simulated reader.

## Staff offline queue

Staff confirm hand-ins into a queue saved on the phone (`lib/features/staff/queue/`). It syncs in order when there is signal, retries with backoff (2s doubling to 1 minute), and every hand-in has a client UUID so a repeated sync never double counts. Tests in `test/staff/` cover offline confirm, reconnect, double sync, a crash between submit and save, and restart with queued items. The "Offline" pill in staff mode toggles a simulated loss of signal for demos.

## Assumptions

Where the designs or prompt were ambiguous, the simplest option was picked:

- The PNGs win over the prompt text: open station pins are pink and meet points are orange flag pins, as drawn. Lineup stage colours follow the PNGs.
- The visitor flow on Station records a trash bag when the bracelet is tapped (the common case). Staff choose the exact item type on Staff scan.
- Map filter chips switch the list under the map and highlight food or stages on the map. Tapping a pin selects it, tapping it again opens the station.
- The quest counter is computed from the quest data (2 of 5 done with the sample quests), so it differs from the "3 of 5" in the static design.
- The demo runs at festival Saturday 17:20 (Travel home uses 21:27) so mock data matches the designs. Real dates and clock are opt-in through build settings.
- Open-Meteo is called live only when the festival is within its 16 day forecast window, otherwise the fixed sample forecast is shown.
- The "Times from NS and 9292" and Open-Meteo credits are small footnotes on the Travel screens, because the data licences ask for them.
- Staff mode is fixed to the Food court station and starts in a demo state with 14 queued hand-ins and no signal.
- The organizer report export copies a CSV to the clipboard, which works on web and phones without a share plugin.
- The NFC, train and bus icons are drawn to match the design's own SVGs; every other icon is Lucide.
