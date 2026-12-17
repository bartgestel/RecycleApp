import { rules } from '@/domain/rules';
import { formatDayTime } from '@/domain/time';
import type { Team } from '@/domain/types';
import type { FestivalOverview } from './data';

export function totalBags(o: Pick<FestivalOverview, 'totals'>): number {
  return o.totals.trashBag + o.totals.canBag + o.totals.ashtray;
}

/** 0..1 towards the festival goal. */
export function festivalProgress(o: Pick<FestivalOverview, 'totals'>, goal = rules.festivalGoal) {
  return goal > 0 ? Math.min(1, totalBags(o) / goal) : 0;
}

const csvCell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const line = (...cells: (string | number)[]) => cells.map(csvCell).join(',');

/** Plain CSV report: totals, teams and busiest stations. */
export function buildReportCsv(o: FestivalOverview, teams: Team[]): string {
  const pct = (n: number) => `${Math.round(n * 100)}%`;
  return [
    line('Festival recycle report', formatDayTime(o.updatedAt)),
    '',
    line('Type', 'Count'),
    line('Trash bags', o.totals.trashBag),
    line('Can bags', o.totals.canBag),
    line('Ashtrays', o.totals.ashtray),
    line('Total', totalBags(o)),
    line('Goal', rules.festivalGoal),
    line('Progress', pct(festivalProgress(o))),
    '',
    line('Team', 'Bags', 'Goal', 'Progress'),
    ...teams.map((t) => line(`Team ${t.name}`, t.bags, t.goal, pct(t.goal ? t.bags / t.goal : 0))),
    '',
    line('Station', 'Hand-ins'),
    ...o.busiest.map((s) => line(s.name, s.count)),
  ].join('\n');
}
