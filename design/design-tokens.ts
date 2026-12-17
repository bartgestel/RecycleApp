// Design tokens for the Festival Recycle App ("Sky" design).
// Source of truth: html/*.html (measured from the final designs). Frame: 390 x 844.

export const colors = {
  bg: '#C9E4FF', // screen background (light blue)
  ink: '#111111', // text, borders, hard shadows, primary buttons
  white: '#FFFFFF',
  yellow: '#FFE066', // accent 1: active tab, hero cards, primary accent
  pink: '#FF9CC8', // accent 2
  mint: '#8EF0B0', // accent 3: success, "On time", done
  orange: '#FFAA6B', // accent 4: team Orange, warnings, NOW pill
  textMuted: '#333333', // secondary text on white
} as const;

export const teams = {
  blue: '#6EA8FF',
  orange: '#FFAA6B',
  pink: '#FF9CC8',
  lime: '#8EF0B0',
  violet: '#B69CFF',
} as const;

export const avatars = { S: '#9CC5FF', N: '#FFB3D1', L: '#B6F0A8' } as const; // seed friends

export const mapColors = {
  background: '#E6F1FB',
  zone: '#C5E8CF', // camping areas
  zoneLabel: '#1F4D2B',
  stage: '#FFD1B0',
  stageLabel: '#7A3411',
  food: '#FFE27A',
  foodLabel: '#5C4A00',
  water: '#BFDDFF',
  road: '#FFFFFF',
  you: '#2F6FED', // blue dot
  stationOpen: colors.mint,
  stationClosed: '#BDBDBD',
  stationSelected: colors.yellow,
  meetPoint: colors.pink,
  labelBg: colors.ink,
  labelFg: colors.white,
} as const;

// Stage colour used for the left border of lineup rows and chips.
export const stageColors = { 'Main stage': colors.yellow, 'Garden stage': colors.mint, 'Tent 3': '#6EA8FF' } as const;

export const radius = {
  card: 22,
  button: 18,
  chip: 16,
  segmented: 18,
  iconBox: 14,
  pill: 999,
} as const;

export const border = { width: 3, color: colors.ink } as const;

// Neo-brutalist hard shadow. In React Native, draw it as an offset sibling View
// (same radius, ink background) behind the card. Do not use blur shadows.
export const hardShadow = { x: 4, y: 4, color: colors.ink } as const;

export const spacing = {
  screenX: 20, // horizontal page padding
  cardGap: 12, // vertical gap between cards (10 inside lists)
  cardPadding: 14,
  headerTop: 24,
} as const;

export const layout = {
  frame: { width: 390, height: 844 },
  tabBarHeight: 72, // white, 3px ink top border, active tab filled yellow
  minTouchTarget: 44,
  mapCardHeightMain: 256,
} as const;

export const typography = {
  family: { medium: 'Outfit_500Medium', bold: 'Outfit_700Bold', extra: 'Outfit_800ExtraBold' },
  // size / weight / line-height
  h1: { size: 32, weight: '800', lineHeight: 1.15 }, // screen titles
  hero: { size: 44, weight: '800', lineHeight: 1.1 }, // big balances, "23 min"
  stat: { size: 30, weight: '800', lineHeight: 1.1 },
  h2: { size: 22, weight: '800', lineHeight: 1.15 },
  h3: { size: 18, weight: '800', lineHeight: 1.15 }, // section titles
  bodyStrong: { size: 16, weight: '700' },
  body: { size: 14, weight: '500' },
  small: { size: 13, weight: '700' },
  tiny: { size: 12, weight: '700' }, // tab labels, eyebrow caps
} as const;

export const motion = { pressScale: 0.98, durationMs: 120 } as const;

// Seed geometry for the stylised festival map (normalised 0..1 of the map box).
export const festivalMap = {
  zones: [
    { id: 'campWest', label: 'Camping West', x: 0.04, y: 0.5, w: 0.32, h: 0.42, kind: 'camping' },
    { id: 'campEast', label: 'Camping East', x: 0.64, y: 0.56, w: 0.32, h: 0.34, kind: 'camping' },
    { id: 'mainStage', label: 'Main stage', x: 0.52, y: 0.04, w: 0.44, h: 0.2, kind: 'stage' },
  ],
  food: { label: 'Food', cx: 0.62, cy: 0.5, rFactor: 0.1 },
  water: { cx: 0.28, cy: 0.27, rx: 0.14, ry: 0.07 },
  roadPath: [
    [0.15, 0.1],
    [0.15, 0.38],
    [0.4, 0.7],
    [0.62, 0.5],
    [0.8, 0.7],
  ],
  roadBranch: [
    [0.4, 0.7],
    [0.18, 0.66],
  ],
  you: { x: 0.38, y: 0.6 },
  stations: [
    { id: 's1', name: 'Main gate station', x: 0.15, y: 0.1, open: true },
    { id: 's2', name: 'Food court station', x: 0.42, y: 0.42, open: true },
    { id: 's3', name: 'Camping East station', x: 0.78, y: 0.68, open: true },
    { id: 's4', name: 'Stage South station', x: 0.86, y: 0.36, open: false },
    { id: 's5', name: 'Camping West station', x: 0.15, y: 0.65, open: true },
  ],
  meetPoints: [
    { id: 'm1', name: 'Big Tree', x: 0.55, y: 0.78 },
    { id: 'm2', name: 'Main gate', x: 0.3, y: 0.14 },
    { id: 'm3', name: 'Stage front', x: 0.64, y: 0.3 },
  ],
} as const;
