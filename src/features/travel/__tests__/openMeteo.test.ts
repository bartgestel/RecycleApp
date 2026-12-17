import { openMeteoWeather } from '@/data/providers/weather';

const respond = (body: unknown) =>
  jest.fn(async () => ({ ok: true, status: 200, json: async () => body })) as unknown as jest.Mock &
    typeof fetch;

describe('Open-Meteo provider inside the forecast window', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2027-07-10T08:00:00.000Z'));
  });
  afterEach(() => jest.useRealTimers());

  it('calls the live API and maps the daily forecast', async () => {
    const fetchImpl = respond({
      daily: {
        time: ['2027-07-16', '2027-07-17', '2027-07-18'],
        weather_code: [2, 0, 61],
        temperature_2m_max: [23.4, 20.6, 18.1],
        precipitation_probability_max: [10, 0, 60],
      },
    });
    const days = await openMeteoWeather(fetchImpl).forecast();
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(String(fetchImpl.mock.calls[0][0])).toContain('api.open-meteo.com/v1/forecast');
    expect(days[1]).toEqual({ date: '2027-07-17', code: 0, tempMax: 21, rainProbability: 0 });
  });

  it('rejects a response that does not match the schema', async () => {
    await expect(openMeteoWeather(respond({ daily: { time: 'x' } })).forecast()).rejects.toThrow();
  });
});
