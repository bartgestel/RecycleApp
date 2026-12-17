import { z } from 'zod';

// zod schemas for every response that crosses the network.

export const openMeteoDailySchema = z.object({
  daily: z.object({
    time: z.array(z.string()),
    weather_code: z.array(z.number()),
    temperature_2m_max: z.array(z.number()),
    precipitation_probability_max: z.array(z.number().nullable()),
  }),
});

export const tripSchema = z.object({
  depart: z.string(),
  arrive: z.string(),
  durationMin: z.number(),
  legs: z.string(),
  source: z.enum(['ns', '9292']),
  changes: z.number(),
  fastest: z.boolean().optional(),
});

export const departureSchema = z.object({
  id: z.string(),
  title: z.string(),
  time: z.string(),
  where: z.string(),
  delayMin: z.number(),
  source: z.enum(['ns', '9292', 'festival']),
});

export const tripsResponseSchema = z.object({ trips: z.array(tripSchema) });
export const departuresResponseSchema = z.object({ departures: z.array(departureSchema) });
