import { now } from '@/domain/clock';
import type { WeatherDay } from '@/domain/types';
import { config, festivalDates } from '../config';
import { getJson } from '../http';
import type { WeatherProvider } from '../interfaces';
import * as seed from '../mock/seed';
import { openMeteoDailySchema } from '../schemas';

/** Builds the Open-Meteo daily forecast URL for the festival days. */
export function openMeteoUrl(dates: string[]): string {
  const params = new URLSearchParams({
    latitude: String(config.festival.latitude),
    longitude: String(config.festival.longitude),
    daily: 'weather_code,temperature_2m_max,precipitation_probability_max',
    timezone: config.festival.timezone,
    start_date: dates[0],
    end_date: dates[dates.length - 1],
  });
  return `${config.openMeteoUrl}?${params.toString()}`;
}

function withinHorizon(dates: string[], today: Date): boolean {
  const last = new Date(`${dates[dates.length - 1]}T00:00:00.000Z`).getTime();
  const first = new Date(`${dates[0]}T00:00:00.000Z`).getTime();
  const day = 86_400_000;
  return (
    first >= today.getTime() - day && last <= today.getTime() + config.forecastHorizonDays * day
  );
}

/**
 * Live Open-Meteo forecast (no key, CC BY 4.0). Falls back to the fixed sample forecast when the
 * festival is outside the 16 day forecast window.
 */
export function openMeteoWeather(fetchImpl: typeof fetch = fetch): WeatherProvider {
  return {
    async forecast(): Promise<WeatherDay[]> {
      const dates = festivalDates();
      const today = process.env.EXPO_PUBLIC_REAL_CLOCK === '1' ? now() : new Date();
      if (!withinHorizon(dates, today)) return seed.weather;
      const data = await getJson(openMeteoUrl(dates), openMeteoDailySchema, fetchImpl);
      return data.daily.time.map((date, i) => ({
        date,
        code: data.daily.weather_code[i] ?? 0,
        tempMax: Math.round(data.daily.temperature_2m_max[i] ?? 0),
        rainProbability: data.daily.precipitation_probability_max[i] ?? 0,
      }));
    },
  };
}

export function mockWeather(): WeatherProvider {
  return { forecast: async () => seed.weather };
}
