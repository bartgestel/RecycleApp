import type { FestivalSummary } from '@/domain/summary';

/** Post-event recap, as on the Summary screen. */
export const summary: FestivalSummary = {
  draw: { rewardTitle: '10% off next year', code: 'GREEN-4F2A-10' },
  handIns: 9,
  tickets: 7,
  munten: 31,
  team: { name: 'Orange', rank: 2, bags: 187, goal: 200 },
  festival: { bags: 2340, goal: 3000 },
};
