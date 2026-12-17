import { teams } from '@/data/mock/seed';
import { mockOrganizerRepo } from '../data';
import { buildReportCsv, festivalProgress, totalBags } from '../report';

describe('organizer report', () => {
  it('matches the design totals', async () => {
    const o = await mockOrganizerRepo().overview();
    expect(totalBags(o)).toBe(2340);
    expect(Math.round(festivalProgress(o) * 100)).toBe(78);
  });

  it('builds a CSV with totals, teams and stations', async () => {
    const o = await mockOrganizerRepo().overview();
    const csv = buildReportCsv(o, teams);
    const lines = csv.split('\n');
    expect(lines[0]).toBe('Festival recycle report,Sat 12:02');
    expect(lines).toContain('Total,2340');
    expect(lines).toContain('Team Blue,156,200,78%');
    expect(lines).toContain('Food court,612');
    expect(csv).not.toMatch(/\u2014/);
  });

  it('quotes cells that contain commas', async () => {
    const o = await mockOrganizerRepo().overview();
    o.busiest = [{ stationId: 'x', name: 'Gate, north', count: 1 }];
    expect(buildReportCsv(o, [])).toContain('"Gate, north",1');
  });
});
