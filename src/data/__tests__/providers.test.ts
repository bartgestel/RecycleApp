import { backendTransit, mockTransit } from '../providers/transit';
import { openMeteoUrl, openMeteoWeather } from '../providers/weather';

const json = (body: unknown, ok = true) =>
  (async () => ({ ok, status: ok ? 200 : 500, json: async () => body })) as unknown as typeof fetch;

describe('Open-Meteo weather', () => {
  it('asks for the daily festival forecast', () => {
    const url = openMeteoUrl(['2027-07-16', '2027-07-18']);
    expect(url).toContain(
      'daily=weather_code%2Ctemperature_2m_max%2Cprecipitation_probability_max',
    );
    expect(url).toContain('start_date=2027-07-16');
    expect(url).toContain('end_date=2027-07-18');
  });

  it('falls back to the sample forecast outside the forecast window', async () => {
    const days = await openMeteoWeather(json({})).forecast();
    expect(days).toHaveLength(3);
  });
});

describe('transit provider', () => {
  it('uses mock data without a backend url', async () => {
    expect(await backendTransit('').tripsToFestival('Eindhoven Centraal')).toEqual(
      await mockTransit().tripsToFestival('x'),
    );
  });

  it('validates backend responses', async () => {
    const bad = backendTransit('https://api.example', json({ trips: [{ depart: 1 }] }));
    await expect(bad.tripsToFestival('x')).rejects.toThrow();
    const good = backendTransit(
      'https://api.example',
      json({
        trips: [
          { depart: 'a', arrive: 'b', durationMin: 10, legs: 'Bus', source: 'ns', changes: 0 },
        ],
      }),
    );
    expect(await good.tripsToFestival('x')).toHaveLength(1);
  });
});
