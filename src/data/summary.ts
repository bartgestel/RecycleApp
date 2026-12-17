import { z } from 'zod';

import type { FestivalSummary } from '@/domain/summary';
import { config } from './config';
import { getJson } from './http';
import { summary as seedSummary } from './mock/summarySeed';

export interface SummaryRepo {
  summary(braceletId: string): Promise<FestivalSummary>;
}

const teamName = z.enum(['Blue', 'Orange', 'Pink', 'Lime', 'Violet']);

export const summarySchema = z.object({
  draw: z.object({ rewardTitle: z.string(), code: z.string() }).nullable(),
  handIns: z.number(),
  tickets: z.number(),
  munten: z.number(),
  team: z.object({ name: teamName, rank: z.number(), bags: z.number(), goal: z.number() }),
  festival: z.object({ bags: z.number(), goal: z.number() }),
});

/** Calls the festival backend when EXPO_PUBLIC_API_URL is set, otherwise returns seed data. */
export function createSummaryRepo(
  apiUrl: string = config.apiUrl,
  fetchImpl: typeof fetch = fetch,
): SummaryRepo {
  return {
    summary: async (braceletId) => {
      if (!apiUrl) return seedSummary;
      return getJson(
        `${apiUrl}/bracelets/${encodeURIComponent(braceletId)}/summary`,
        summarySchema,
        fetchImpl,
      );
    },
  };
}

let instance: SummaryRepo | null = null;

export function summaryRepo(): SummaryRepo {
  if (!instance) instance = createSummaryRepo();
  return instance;
}

/** Test helper: replace the shared repository. */
export function setSummaryRepo(next: SummaryRepo | null): void {
  instance = next;
}
