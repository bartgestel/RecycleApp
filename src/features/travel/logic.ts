// Pure helpers for the travel screens. No React, no data fetching, unit tested.

import { festivalDates } from '@/data/config';
import { FESTIVAL_UTC_OFFSET_MIN, formatDay, formatTime, minutesBetween } from '@/domain/time';
import type { Departure, PackItem, Trip, WeatherDay } from '@/domain/types';

const LONG_DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

/** Rain chance from which we tell people to bring a jacket. */
export const RAIN_ALERT_PERCENT = 40;
/** Walk from the camping and stages to the shuttle at Gate B. */
export const WALK_TO_SHUTTLE_MIN = 20;
/** The home reminder goes off this long before you need to leave. */
export const REMIND_BEFORE_MIN = 10;
/** Shuttle ride from Gate B to the train station. */
export const SHUTTLE_RIDE_MIN = 15;

/** Festival local date "2027-07-17" for a moment. */
export function localDate(at: Date): string {
  return new Date(at.getTime() + FESTIVAL_UTC_OFFSET_MIN * 60_000).toISOString().slice(0, 10);
}

/** "Saturday" for a local date "2027-07-17". */
export function longDay(date: string): string {
  return LONG_DAYS[new Date(`${date}T12:00:00.000Z`).getUTCDay()];
}

/** 1-based festival day for a moment, or null outside the festival. */
export function festivalDay(at: Date, dates: string[] = festivalDates()): number | null {
  const i = dates.indexOf(localDate(at));
  return i < 0 ? null : i + 1;
}

export type WeatherKind = 'sun' | 'partly' | 'cloud' | 'fog' | 'rain' | 'snow' | 'storm';

/** Groups WMO weather codes (as used by Open-Meteo) into what we show. */
export function weatherKind(code: number): WeatherKind {
  if (code <= 1) return 'sun';
  if (code === 2) return 'partly';
  if (code === 3) return 'cloud';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'rain';
}

const KIND_WORDS: Record<WeatherKind, string> = {
  sun: 'sunny',
  partly: 'partly cloudy',
  cloud: 'cloudy',
  fog: 'foggy',
  rain: 'rainy',
  snow: 'snowy',
  storm: 'stormy',
};

/** "21° and sunny, no rain" or "18° and rainy, 60% rain" */
export function weatherSummary(day: WeatherDay): string {
  const rain = day.rainProbability < 20 ? 'no rain' : `${day.rainProbability}% rain`;
  return `${day.tempMax}° and ${KIND_WORDS[weatherKind(day.code)]}, ${rain}`;
}

/** Rounds a moment to the nearest whole hour, e.g. 11:58 becomes 12:00. */
export function roundToHour(iso: string): Date {
  const hour = 3_600_000;
  return new Date(Math.round(new Date(iso).getTime() / hour) * hour);
}

/** "Sat 12:00 · 21° and sunny, no rain", for when the first trip arrives. */
export function arrivalWeatherLine(trip: Trip, forecast: WeatherDay[]): string | null {
  const at = roundToHour(trip.arrive);
  const day = forecast.find((d) => d.date === localDate(at));
  if (!day) return null;
  return `${formatDay(at)} ${formatTime(at)} · ${weatherSummary(day)}`;
}

/** "11:12 to 11:58" */
export function tripTitle(trip: Trip): string {
  return `${formatTime(trip.depart)} to ${formatTime(trip.arrive)}`;
}

/**
 * "46 min · NS Sprinter + shuttle, 1 change". As in the design, the change count is only added to
 * NS journeys: 9292 already describes every leg in its legs text.
 */
export function tripSubtitle(trip: Trip): string {
  const changes =
    trip.changes === 0 || trip.source !== 'ns'
      ? ''
      : `, ${trip.changes} ${trip.changes === 1 ? 'change' : 'changes'}`;
  return `${trip.durationMin} min · ${trip.legs}${changes}`;
}

/** The rainiest day from `from` on, when it is wet enough to warn about. */
export function rainiestDay(forecast: WeatherDay[], from: string): WeatherDay | null {
  const wet = forecast
    .filter((d) => d.date >= from && d.rainProbability >= RAIN_ALERT_PERCENT)
    .sort((a, b) => b.rainProbability - a.rainProbability || a.date.localeCompare(b.date));
  return wet[0] ?? null;
}

/** Forecast note on the Home screen, about the next festival day. */
export function homeForecastNote(forecast: WeatherDay[], today: string): WeatherDay | null {
  const upcoming = forecast.filter((d) => d.date > today);
  return upcoming[0] ?? forecast.find((d) => d.date === today) ?? null;
}

/** "Sunday: 60% rain, take a jacket" or "Sunday: 21° and sunny" */
export function homeForecastText(day: WeatherDay): string {
  if (day.rainProbability >= RAIN_ALERT_PERCENT) {
    return `${longDay(day.date)}: ${day.rainProbability}% rain, take a jacket`;
  }
  return `${longDay(day.date)}: ${day.tempMax}° and ${KIND_WORDS[weatherKind(day.code)]}`;
}

/** Hint at the top of the pack list. */
export function packingHint(forecast: WeatherDay[], today: string): string {
  const wet = rainiestDay(forecast, today);
  if (wet) return `${longDay(wet.date)} has ${wet.rainProbability}% rain. Pack a rain jacket.`;
  return 'No rain in the forecast. Pack sunscreen.';
}

export function packProgress(items: PackItem[]): { packed: number; total: number } {
  return { packed: items.filter((i) => i.packed).length, total: items.length };
}

/** Applies the visitor's local checkbox choices on top of the list from the server. */
export function mergePacked(items: PackItem[], overrides: Record<string, boolean>): PackItem[] {
  return items.map((i) => ({ ...i, packed: overrides[i.id] ?? i.packed }));
}

/** Actual departure time including delay. */
export function expectedTime(d: Departure): Date {
  return new Date(new Date(d.time).getTime() + d.delayMin * 60_000);
}

export type DepartureStatus = { label: string; late: boolean };

export function departureStatus(d: Departure): DepartureStatus {
  return d.delayMin > 0
    ? { label: `+${d.delayMin} min`, late: true }
    : { label: 'On time', late: false };
}

/** "22:10 · Gate B" (scheduled time; the status pill shows any delay) */
export function departureSubtitle(d: Departure): string {
  return `${formatTime(d.time)} · ${d.where}`;
}

export interface LeavePlan {
  first: Departure;
  train: Departure | null;
  leaveAt: Date;
  leaveInMin: number;
  remindAt: Date;
  /** "Shuttle 22:10, then NS Sprinter 22:41" */
  summary: string;
}

/** Strips the destination from a departure title: "NS Sprinter Eindhoven" becomes "NS Sprinter". */
function serviceName(d: Departure): string {
  if (d.source === 'festival') return 'Shuttle';
  const words = d.title.split(' ');
  return words.length > 2 ? words.slice(0, 2).join(' ') : d.title;
}

/**
 * When to leave to get home: walk to the next shuttle, then catch the first NS train that the
 * shuttle reaches in time. Falls back to the next departure of any kind without a shuttle.
 */
export function leavePlan(departures: Departure[], now: Date): LeavePlan | null {
  const upcoming = [...departures]
    .filter((d) => expectedTime(d).getTime() >= now.getTime())
    .sort((a, b) => expectedTime(a).getTime() - expectedTime(b).getTime());
  const first = upcoming.find((d) => d.source === 'festival') ?? upcoming[0];
  if (!first) return null;

  const firstAt = expectedTime(first).getTime();
  const train =
    first.source === 'festival'
      ? (upcoming.find(
          (d) =>
            d.source === 'ns' && expectedTime(d).getTime() >= firstAt + SHUTTLE_RIDE_MIN * 60_000,
        ) ?? null)
      : null;

  const leaveAt = new Date(firstAt - WALK_TO_SHUTTLE_MIN * 60_000);
  const leaveInMin = Math.max(0, minutesBetween(now, leaveAt));
  const remindAt = new Date(leaveAt.getTime() - REMIND_BEFORE_MIN * 60_000);
  const firstPart = `${serviceName(first)} ${formatTime(expectedTime(first))}`;
  const summary = train
    ? `${firstPart}, then ${serviceName(train)} ${formatTime(expectedTime(train))}`
    : firstPart;
  return { first, train, leaveAt, leaveInMin, remindAt, summary };
}

/** "23 min", "1 h 5 min" or "Now" */
export function durationLabel(min: number): string {
  if (min <= 0) return 'Now';
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}
