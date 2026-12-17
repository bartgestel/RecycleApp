# Build prompt: Festival Recycle App

Paste this whole file into your coding agent (Claude Code, Cursor, etc.) from the root of an empty repo. Put the `design/` folder from this handoff in the repo first (it holds the screens, tokens and this prompt).

---

## 1. Role and goal

You are a senior TypeScript engineer. Build a mobile app that implements the attached designs **pixel-faithfully**, with a clean architecture that can later move from mock data to real APIs.

**The app:** a festival companion that makes recycling easy and rewarding. Visitors hand in a full trash bag, a bag of cans or a full portable ashtray at a recycle station, tap their NFC festival bracelet, and take a fresh bag. Each hand-in earns tickets and Munten (festival currency). Visitors are split into equally sized teams with a shared recycle goal. The app also has a festival map, friend check-in at meet points, travel info (NS, 9292, weather), the lineup, side activities (chess and gaming tournaments), a staff mode for stations, and an organizer overview.

**Principle:** calm, clear, almost no friction. People use it for seconds at a time, outdoors, in sunlight. High contrast, big touch targets, few steps.

**Scope for this build:** front end with a mock data layer behind interfaces. No login and no onboarding (the bracelet is linked on site). No real payments. Real NFC only where noted.

## 2. Design source of truth

- `design/screens/App-*.png`: 20 final screens at 2x (780 x 1688). Match these.
- `design/html/App-*.html`: the same screens as static HTML/CSS. Open `App-Map.html` in a browser and click around: links between files are the navigation graph. Read the HTML for exact paddings, font sizes and colors.
- `design/design-tokens.ts`: colors, radii, typography, spacing, map geometry. Import these values, never hard-code them in components.
- Frame is 390 x 844 (iPhone 14). Layouts must also work on 360 to 430 wide: use flex and the 20px side padding, not fixed widths.

If the PNG and the HTML ever disagree, the PNG wins. If something is ambiguous, pick the simplest option and list it under "Assumptions" in the final message.

## 3. Stack (defaults, change only with a reason)

- **React Native with Expo (SDK current), TypeScript strict mode, Expo Router** (file-based routes).
- Fonts: `@expo-google-fonts/outfit` (500, 700, 800).
- Icons: `lucide-react-native` (stroke width 2.4, round caps). Closest matches: map, users, wallet, train, music, search, flag, recycle, shopping-bag, droplet, ticket, clock, heart, check, nfc, bell, trash-2, refresh-cw, trophy, arrow-right, arrow-left, sun, cloud-rain, bus, gamepad-2, crown (chess), navigation (route).
- Stylised map: `react-native-svg`, drawn from the seed geometry in `design-tokens.ts`. No map tiles.
- State: `zustand` for local state, `@tanstack/react-query` for async data, `zod` to validate API responses.
- Offline queue for staff mode: `expo-sqlite` (or MMKV). Connectivity: `@react-native-community/netinfo`.
- NFC: `react-native-nfc-manager` (needs a dev build, not Expo Go). Hide it behind an `NfcReader` interface with a mock that simulates a tap, so the app runs in Expo Go.
- Tests: Vitest or Jest for logic, React Native Testing Library for screens.
- Lint and format: ESLint + Prettier. Scripts: `typecheck`, `lint`, `test`.

Because Expo Router supports web, make `npx expo start --web` work too. It is the fastest way to visually compare against the PNGs.

## 4. Visual system (details are in `design-tokens.ts`)

- Style: playful neo-brutalist. Every card, button, chip and input has a **3px ink (#111) border** and rounded corners. Cards and primary buttons have a **hard 4px offset shadow** (no blur).
  - In React Native, draw the hard shadow as an absolutely positioned sibling `View` behind the card, offset by (4, 4), same radius, ink background. Build it once as `<Card>`.
- Background `#C9E4FF`. Accents: yellow `#FFE066` (active tab, hero cards), mint `#8EF0B0` (success, on time), pink `#FF9CC8`, orange `#FFAA6B`. Text is `#111` on every accent. White text only on ink buttons.
- Font: Outfit. Titles 32/800, section titles 18/800, body 14 to 16 with weight 500 or 700, tab labels 12/700.
- Bottom tab bar: 72px, white, 3px ink top border, 5 tabs (Map, Crew, Wallet, Travel, Lineup). Active tab has a yellow fill. Staff mode has its own 2-tab bar (Scan, Station).
- Every touch target is at least 44 x 44. Contrast at least 4.5:1 for text.
- No emoji. Icons only from the icon set.

## 5. Screens, routes and behavior

Build all 20. Names match the files (`App-<Name>`).

| # | Name | Route | Tab | What it shows and does |
|---|---|---|---|---|
| 1 | Map | `/(tabs)/map` | Map | Search field, filter chips (Stations, Meet points, Food, Stages), stylised map with station pins (open green, closed grey, selected yellow), meet pins (pink) with friend avatars, "you" blue dot. Below: nearest stations list and "Sam is at Big Tree" row. Tap a station row to open Station. Tap the friend row to open Check in. |
| 2 | Station | `/station/[id]` | Map | Queue status, what you can hand in (with rewards), 3 steps, "Show route" (back to map with route highlighted), "I am here, tap bracelet" (goes to Hand-in). |
| 3 | CheckIn | `/check-in` | Map | Pick one meet point (radio-style cards, friends there shown). "Check in at Big Tree" saves it and goes to Crew. Visible to the crew for 2 hours. This is not live location. |
| 4 | HandIn | `/hand-in` | Map | Success state after a bracelet tap: what was handed in, reward pills, "Take a fresh bag", team progress bar. Buttons: Done (Map), My tickets (Tickets). |
| 5 | Crew | `/(tabs)/crew` | Crew | Team card with progress and rank, leaderboard of 5 teams, friends list with check-in status, link to Quests. |
| 6 | Quests | `/quests` | Crew | Day quests with progress segments, reward pills, done state. |
| 7 | Munten | `/(tabs)/wallet/munten` | Wallet | Balance, Top up, Show bracelet, bracelet strip, recent transactions. |
| 8 | Tickets | `/(tabs)/wallet/tickets` | Wallet | Default wallet tab. Draw card (Sunday 21:00, entries), ticket history. |
| 9 | Rewards | `/(tabs)/wallet/rewards` | Wallet | Rewards with progress bars and a Claim button when affordable. |
| 10 | Summary | `/summary` | Wallet | Post-event: draw result, personal stats, team result, festival total. Shown after the event ends. |
| 11 | TravelTo | `/(tabs)/travel` | Travel | Segmented To festival / Home. From and to fields with swap, journey options (NS and 9292), weather line, link to Pack list. |
| 12 | TravelHome | `/(tabs)/travel/home` | Travel | "Leave in X min" card, reminder button, next departures with live status, forecast note. |
| 13 | Packing | `/packing` | Travel | Weather hint, progress bar, checkbox list (persisted). |
| 14 | Lineup | `/(tabs)/lineup` | Lineup | Segmented Music / Activities, Now playing card, Up next, Later tonight, heart to save an act. Tapping the Now card opens Act. |
| 15 | Act | `/act/[id]` | Lineup | Details, set progress, walk time, crowd level, friends going, save to plan, remind, show on map. |
| 16 | Activities | `/(tabs)/lineup/activities` | Lineup | Tournaments and games with spots left and status. Tapping chess opens Chess. |
| 17 | Chess | `/activity/[id]` | Lineup | Activity detail: time, your first match, bracket summary, add to plan, invite a friend. |
| 18 | StaffScan | `/staff/scan` | Staff | Offline-first. Shows bracelet read, choose item type, big "Confirm hand-in", sync note. |
| 19 | StaffStation | `/staff/station` | Staff | Counts per item, stack level and Request pickup, sync status with Sync button, last scans. |
| 20 | Organizer | `/organizer` | none | Totals, team bars, waste types, busiest stations, Export report. |

### Navigation graph (from the HTML links, tab bar excluded)

```
Map        -> CheckIn, Station
Station    -> HandIn, Map
CheckIn    -> Crew, Map
HandIn     -> Map, Tickets
Crew       -> Quests
Quests     -> Crew
Munten / Tickets / Rewards -> each other (segmented control)
TravelTo   -> TravelHome (segmented), Packing
TravelHome -> TravelTo (segmented)
Packing    -> TravelTo
Lineup     -> Act, Activities (segmented)
Activities -> Chess, Lineup (segmented)
Act        -> Lineup, Map
Chess      -> Activities
StaffScan  -> StaffStation
Summary, StaffStation, Organizer: leaf screens
```

Staff and Organizer are reachable through a hidden entry (for example a long press on the Map title) plus a dev menu. Normal visitors never see them.

## 6. Components to build first (in `src/ui/`)

`Screen` (safe area, 20px padding, scroll), `Header` (title, optional back button, right slot), `Card` (border, hard shadow, optional bg), `Pill`, `Chip` (toggle, `accessibilityState.selected`), `Segmented` (route-aware), `Button` (variants: primary ink, secondary white, accent yellow; optional icon), `ProgressBar` (`accessibilityRole="progressbar"` with value), `Row` (icon box, title, subtitle, right slot), `AvatarRow`, `HeartToggle`, `BraceletBand`, `CheckboxRow`, `StatTile`, `TabBar`, `StaffTabBar`, `StationMap` (SVG). Write a small Storybook-style `/dev/gallery` route that shows each one.

## 7. Domain model (`src/domain/types.ts`)

```ts
type ItemType = 'trashBag' | 'canBag' | 'ashtray';
interface Station { id: string; name: string; x: number; y: number; open: boolean; closesAt: string; queueMinutes: number }
interface MeetPoint { id: string; name: string; x: number; y: number }
interface CheckIn { userId: string; meetPointId: string; at: string; expiresAt: string } // expires after 2h
interface Team { id: string; name: 'Blue' | 'Orange' | 'Pink' | 'Lime' | 'Violet'; bags: number; goal: number } // goal 200
interface HandIn { id: string; braceletId: string; stationId: string; item: ItemType; at: string; synced: boolean } // id is a client UUID
interface WalletState { munten: number; tickets: number; history: Transaction[] }
interface Reward { id: string; title: string; cost: { tickets?: number; munten?: number }; sub: string }
interface Act { id: string; name: string; stage: 'Main stage' | 'Garden stage' | 'Tent 3'; start: string; end: string; kind: 'music' | 'activity' }
interface Activity { id: string; title: string; venue: string; start: string; capacity: number; registered: number; kind: 'chess' | 'gaming' | 'sport' }
interface Trip { depart: string; arrive: string; durationMin: number; legs: string; source: 'ns' | '9292' }
interface WeatherDay { date: string; code: number; tempMax: number; rainProbability: number }
interface PackItem { id: string; label: string; hint?: string; packed: boolean }
```

### Economy rules (configurable in `src/domain/rules.ts`)

- Trash bag: +1 ticket. Ashtray: +1 ticket. Bag of cans: +5 Munten. Every hand-in adds 1 to the team total.
- Rewards: Free drink costs 5 Munten. 10% off next year costs 6 tickets. Festival hoodie costs 10 tickets. Mystery prize costs 8 tickets.
- Tickets are draw entries. The draw is Sunday 21:00. After the draw, the Summary screen shows the result.
- Check-ins expire after 2 hours.
- A hand-in is idempotent by `HandIn.id`. Never double count when the offline queue syncs twice.

## 8. Data layer and APIs

Create repository interfaces in `src/data/` with in-memory **mock** implementations seeded from the sample content visible in the screens (same names, numbers and times). The UI only talks to the interfaces.

| Interface | Mock now | Real later |
|---|---|---|
| `FestivalRepo` (stations, meet points, acts, activities, teams) | seed data | small backend (Hono + Postgres or SQLite) |
| `WalletRepo` | in-memory | same backend, bracelet ID as key |
| `CheckInRepo` | in-memory | same backend |
| `WeatherProvider` | fixed forecast | **Open-Meteo** (no API key, free for non-commercial, attribute CC BY 4.0). Use the `daily` forecast for the festival days: weather code, max temperature, max precipitation probability. Check the current docs for exact parameter names. |
| `TransitProvider` | fixed trips and departures | **NS Reisinformatie API** (needs a subscription key from the NS API Portal) and **9292 APIs** (access needs approval, so build the interface and mock only). |
| `TournamentProvider` | fixed bracket | Challonge or start.gg (pick one later). |
| `NfcReader` | simulated tap | `react-native-nfc-manager` |

Rules for external APIs:

- API keys never ship in the app. The app calls your backend, the backend calls NS and 9292. For this build, implement the provider with a `fetch` to `process.env.EXPO_PUBLIC_API_URL` and a mock fallback when it is unset.
- Validate every response with `zod`. Show a calm inline error and the last cached value when a call fails. Never block the screen.
- Cache with React Query: weather 30 minutes, departures 30 seconds while the Travel tab is focused.
- Show "Times from NS and 9292" and the Open-Meteo credit as in the designs.

## 9. Staff mode (offline first)

- `StaffScan`: bracelet read, choose item type, confirm. Confirm writes a `HandIn` to the local SQLite queue immediately and shows success. It must work with no signal.
- A background sync sends unsynced hand-ins in order when NetInfo reports a connection. Retry with backoff. Show "N hand-ins waiting" on `StaffStation` and make the Sync button run the same function.
- Wallet and team totals update when the sync succeeds. The visitor sees the ticket once it is synced (the designs say this on the Staff screen).
- Test the queue: offline confirm, reconnect, double sync, app restart with items still queued.

## 10. Accessibility and quality bar

- Every interactive element has an accessible label and role. Toggles expose selected or checked state. Progress bars expose their value.
- Support dynamic type up to 130% without clipping (let rows grow).
- Respect reduced motion. Only motion allowed: a 120ms press scale and screen transitions.
- Dark mode is out of scope. Do not add it.
- Copy rules: sentence case, plain words, no emoji, **never use an em dash** in any string or comment. Use a comma, colon or period.
- Strict TypeScript, no `any`. No unused code. Small files with one clear job.

## 11. Build order (commit after each step, keep the app running)

1. Project setup, tokens, fonts, `Screen`, `Card`, `Pill`, `Button`, `Chip`, `ProgressBar`, `TabBar`, gallery route.
2. Domain types, rules with unit tests, mock repositories.
3. Map, Station, CheckIn, HandIn, Crew, Quests (the core loop).
4. Wallet (Munten, Tickets, Rewards) and Summary.
5. Travel (To, Home, Packing) with the Open-Meteo provider live and NS/9292 mocked.
6. Lineup, Act, Activities, Chess.
7. Staff mode with the offline queue and tests, Organizer.
8. Polish: accessibility pass, visual comparison against every PNG, empty and error states.

## 12. Acceptance criteria

- All 20 screens exist and visually match `design/screens/*.png` at 390 x 844 (compare on Expo web with a screenshot diff or side by side).
- Every link in the navigation graph works, and the tab bar highlights the right tab for each screen.
- Core loop works end to end with mocks: Map, Station, Hand-in, Tickets show +1 ticket, Crew shows +1 bag.
- Check-in at a meet point shows up on Crew and on the Map row.
- Staff offline queue passes its tests.
- `npm run typecheck`, `npm run lint` and `npm test` pass.
- No em dashes anywhere in the repo.

## 13. Out of scope

Login, onboarding, push notifications backend, real payments and top up, admin tooling beyond the Organizer screen, dark mode, localization (UI is English for now).

## 14. How to work

Start by reading `design/html/App-Map.html` and the PNGs, then propose the folder structure in a few lines and begin step 1. Work in small commits. After each build step, run typecheck, lint and tests, and say what changed in one or two sentences. At the end, give a short list of assumptions and anything that needs a decision from me (API keys, NFC dev build, backend hosting).
