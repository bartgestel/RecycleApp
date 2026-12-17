import { config } from '../config';
import { getJson } from '../http';
import type { TransitProvider } from '../interfaces';
import * as seed from '../mock/seed';
import { departuresResponseSchema, tripsResponseSchema } from '../schemas';

/**
 * NS and 9292 go through the festival backend so API keys never ship in the app.
 * Without EXPO_PUBLIC_API_URL the provider returns the fixed sample trips and departures.
 */
export function backendTransit(
  apiUrl = config.apiUrl,
  fetchImpl: typeof fetch = fetch,
): TransitProvider {
  if (!apiUrl) return mockTransit();
  return {
    async tripsToFestival(from) {
      const url = `${apiUrl}/transit/trips?from=${encodeURIComponent(from)}`;
      return (await getJson(url, tripsResponseSchema, fetchImpl)).trips;
    },
    async departuresHome() {
      return (await getJson(`${apiUrl}/transit/departures`, departuresResponseSchema, fetchImpl))
        .departures;
    },
  };
}

export function mockTransit(): TransitProvider {
  return {
    tripsToFestival: async () => seed.trips,
    departuresHome: async () => seed.departures,
  };
}
