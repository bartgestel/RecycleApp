import { departures, packList, trips, weather } from '@/data/mock/seed';
import type { Departure } from '@/domain/types';
import {
  arrivalWeatherLine,
  departureStatus,
  departureSubtitle,
  durationLabel,
  festivalDay,
  homeForecastNote,
  homeForecastText,
  leavePlan,
  mergePacked,
  packingHint,
  packProgress,
  tripSubtitle,
  tripTitle,
  weatherKind,
  weatherSummary,
} from '../logic';
import { DEMO_HOME_NOW } from '../travelClock';

const dates = ['2027-07-16', '2027-07-17', '2027-07-18'];

describe('festival day', () => {
  it('counts from the first festival day in festival time', () => {
    expect(festivalDay(new Date('2027-07-17T15:20:00.000Z'), dates)).toBe(2);
    // 23:30 UTC on Saturday is already Sunday 01:30 at the festival
    expect(festivalDay(new Date('2027-07-17T23:30:00.000Z'), dates)).toBe(3);
    expect(festivalDay(new Date('2027-07-20T12:00:00.000Z'), dates)).toBeNull();
  });
});

describe('journeys to the festival', () => {
  it('formats trips like the design', () => {
    expect(tripTitle(trips[0])).toBe('11:12 to 11:58');
    expect(tripSubtitle(trips[0])).toBe('46 min · NS Sprinter + shuttle, 1 change');
    expect(tripSubtitle(trips[1])).toBe('53 min · NS Intercity + bus 401');
    expect(tripSubtitle({ ...trips[0], changes: 2 })).toContain('2 changes');
    expect(tripSubtitle({ ...trips[0], changes: 0 })).toBe('46 min · NS Sprinter + shuttle');
  });

  it('shows the weather at the rounded arrival hour', () => {
    expect(arrivalWeatherLine(trips[0], weather)).toBe('Sat 12:00 · 21° and sunny, no rain');
    expect(arrivalWeatherLine(trips[0], [])).toBeNull();
  });
});

describe('weather words', () => {
  it('groups WMO codes', () => {
    expect(weatherKind(0)).toBe('sun');
    expect(weatherKind(2)).toBe('partly');
    expect(weatherKind(45)).toBe('fog');
    expect(weatherKind(61)).toBe('rain');
    expect(weatherKind(81)).toBe('rain');
    expect(weatherKind(73)).toBe('snow');
    expect(weatherKind(95)).toBe('storm');
  });

  it('mentions rain from 20 percent', () => {
    expect(weatherSummary({ date: 'x', code: 61, tempMax: 18, rainProbability: 60 })).toBe(
      '18° and rainy, 60% rain',
    );
  });

  it('warns about Sunday rain on the Home screen and the pack list', () => {
    const note = homeForecastNote(weather, '2027-07-17');
    expect(note && homeForecastText(note)).toBe('Sunday: 60% rain, take a jacket');
    expect(packingHint(weather, '2027-07-16')).toBe('Sunday has 60% rain. Pack a rain jacket.');
    const dry = weather.map((d) => ({ ...d, rainProbability: 0 }));
    expect(packingHint(dry, '2027-07-16')).toBe('No rain in the forecast. Pack sunscreen.');
    expect(homeForecastText(dry[2])).toBe('Sunday: 18° and rainy');
  });
});

describe('leaving the festival', () => {
  const now = new Date(DEMO_HOME_NOW);

  it('plans the shuttle and the train after it', () => {
    const plan = leavePlan(departures, now);
    expect(plan?.summary).toBe('Shuttle 22:10, then NS Sprinter 22:41');
    expect(plan?.leaveInMin).toBe(23);
    expect(durationLabel(plan?.leaveInMin ?? 0)).toBe('23 min');
  });

  it('skips departures that already left and uses the next shuttle', () => {
    const later: Departure = { ...departures[0], id: 'late', time: '2027-07-17T21:10:00.000Z' };
    const plan = leavePlan([...departures, later], new Date('2027-07-17T20:15:00.000Z'));
    expect(plan?.first.id).toBe('late');
    expect(plan?.train).toBeNull();
  });

  it('falls back to any departure without a shuttle', () => {
    const plan = leavePlan(
      departures.filter((d) => d.source !== 'festival'),
      now,
    );
    expect(plan?.first.id).toBe('d2');
    expect(leavePlan([], now)).toBeNull();
  });

  it('labels status and durations', () => {
    expect(departureStatus(departures[0])).toEqual({ label: 'On time', late: false });
    expect(departureStatus(departures[3])).toEqual({ label: '+3 min', late: true });
    expect(departureSubtitle(departures[0])).toBe('22:10 · Gate B');
    expect(durationLabel(0)).toBe('Now');
    expect(durationLabel(60)).toBe('1 h');
    expect(durationLabel(65)).toBe('1 h 5 min');
  });
});

describe('pack list', () => {
  it('counts packed items with local choices applied', () => {
    expect(packProgress(packList)).toEqual({ packed: 3, total: 7 });
    const merged = mergePacked(packList, { p4: true, p1: false });
    expect(packProgress(merged)).toEqual({ packed: 3, total: 7 });
    expect(merged.find((i) => i.id === 'p4')?.packed).toBe(true);
  });
});
