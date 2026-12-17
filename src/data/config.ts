// Runtime configuration. Values come from EXPO_PUBLIC_* env vars with safe defaults.

export const config = {
  /** Festival backend. When unset, providers use mock data. Keys for NS and 9292 live there. */
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? '',
  festival: {
    /** First festival day (Friday), local date. */
    startDate: process.env.EXPO_PUBLIC_FESTIVAL_START ?? '2027-07-16',
    days: 3,
    latitude: 51.44,
    longitude: 5.48,
    timezone: 'Europe/Amsterdam',
  },
  openMeteoUrl: 'https://api.open-meteo.com/v1/forecast',
  /** Open-Meteo forecasts reach 16 days ahead. */
  forecastHorizonDays: 16,
} as const;

export function festivalDates(
  start = config.festival.startDate,
  days = config.festival.days,
): string[] {
  const base = new Date(`${start}T00:00:00.000Z`);
  return Array.from({ length: days }, (_, i) =>
    new Date(base.getTime() + i * 86_400_000).toISOString().slice(0, 10),
  );
}
