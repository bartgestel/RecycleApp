export const BACKOFF_BASE_MS = 2_000;
export const BACKOFF_MAX_MS = 60_000;

/** Exponential backoff: 2s, 4s, 8s ... capped at one minute. `attempt` starts at 1. */
export function backoffDelay(
  attempt: number,
  base = BACKOFF_BASE_MS,
  max = BACKOFF_MAX_MS,
): number {
  return Math.min(max, base * 2 ** Math.max(0, attempt - 1));
}
