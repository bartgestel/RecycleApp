import type { TeamName } from './types';

/** Post-event recap for one visitor, shown on the Summary screen after the Sunday draw. */
export interface FestivalSummary {
  /** Null when the visitor did not win anything in the draw. */
  draw: { rewardTitle: string; code: string } | null;
  handIns: number;
  tickets: number;
  munten: number;
  team: { name: TeamName; rank: number; bags: number; goal: number };
  festival: { bags: number; goal: number };
}
