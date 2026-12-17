# Festival Recycle App: design handoff

## What is in here

| Path | What it is |
|---|---|
| `PROMPT.md` | The build prompt. Paste it into your coding agent. |
| `design-tokens.ts` | Colors, radii, typography, spacing and map geometry, ready to import. |
| `screens/App-*.png` | The 20 final screens at 2x (780 x 1688). |
| `html/App-*.html` | The same screens as static HTML and CSS. Open `html/App-Map.html` and click through. Fonts are bundled in `html/fonts`. |

## Use it

1. Create a repo and copy this folder into it as `design/`.
2. Open your coding agent in the repo root.
3. Paste `design/PROMPT.md` as the first message (or tell the agent to read it).

## The 20 screens

Map, Station, CheckIn, HandIn, Crew, Quests, Munten, Tickets, Rewards, Summary, TravelTo, TravelHome, Packing, Lineup, Act, Activities, Chess, StaffScan, StaffStation, Organizer.

## Notes

- All names, times and numbers in the designs are sample data.
- The default stack in the prompt is React Native with Expo and TypeScript. If you want a web app (PWA) instead, tell the agent to keep the same structure and swap the UI layer.
- The live, editable canvas with all design rounds is the Claude artifact you already have open.
