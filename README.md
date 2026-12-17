# Festival Recycle App

A festival companion that makes recycling easy and rewarding. Built with Expo (SDK 58), Expo Router and strict TypeScript. The designs live in `design/` (PNG screens, static HTML, `design-tokens.ts`).

## Run it

```bash
npm install
npx expo start --web   # fastest way to compare against design/screens
npx expo start         # Expo Go on a phone (NFC is simulated)
```

Scripts: `npm run typecheck`, `npm run lint`, `npm test`.

Hidden entries: long press the Map title to open staff mode, or go to `/dev` for the dev menu (gallery, staff, organizer, summary).

## Folder structure

```
app/                  Expo Router routes (thin: read params, render a feature screen)
  (tabs)/             Visitor screens with the 5-tab bar (Map, Crew, Wallet, Travel, Lineup)
  staff/              Staff mode with its own 2-tab bar (Scan, Station)
  organizer.tsx       Organizer overview (no tab bar)
  dev/                Gallery and dev menu
src/
  theme/              Re-exports design/design-tokens.ts plus font helpers
  ui/                 Shared components (Card, Button, Pill, Chip, Segmented, Row, TabBar ...)
  domain/             Types, economy rules, time and clock helpers (pure, unit tested)
  data/               Repository interfaces, mock backend, providers, React Query hooks
  state/              zustand stores for local persisted choices
  features/<area>/    Screen components and screen-specific pieces
```

## Conventions

- Import colors, radii, spacing and type sizes from `@/theme`. Never hard-code them in components.
- Screens use `Screen`, `Header`, `Card` and `Row` from `@/ui`. Cards get their hard shadow from `Card`.
- The UI only talks to `src/data/queries.ts` hooks, which call the repository interfaces in `src/data/interfaces.ts`.
- Mock data in `src/data/mock/seed.ts` matches the designs. The demo clock is fixed at festival Saturday 17:20 (`src/domain/clock.ts`).
- Copy is sentence case, plain words, no emoji and never an em dash.

## Environment

| Variable                     | Purpose                                                                                                   |
| ---------------------------- | --------------------------------------------------------------------------------------------------------- |
| `EXPO_PUBLIC_API_URL`        | Festival backend. NS and 9292 calls go through it so keys never ship. Unset means mock data.              |
| `EXPO_PUBLIC_FESTIVAL_START` | First festival day (default `2027-07-16`). Open-Meteo is called live when the festival is within 16 days. |
| `EXPO_PUBLIC_REAL_CLOCK`     | `1` uses the device clock instead of the demo time.                                                       |
| `EXPO_PUBLIC_REAL_NFC`       | `1` uses `react-native-nfc-manager` (needs a dev build, not Expo Go).                                     |

Weather data by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0).
