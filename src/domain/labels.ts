import type { Station } from './types';

/** Queue of 3 minutes or less counts as short. */
export const SHORT_QUEUE_MIN = 3;

export function stationRowSubtitle(s: Station): string {
  const parts = [`${s.walkMinutes} min`, `open until ${s.closesAt}`];
  if (s.queueMinutes <= SHORT_QUEUE_MIN) parts.push('short queue');
  return parts.join(' · ');
}

export function queueLabel(s: Station): string {
  if (!s.open) return 'Closed right now';
  if (s.queueMinutes <= SHORT_QUEUE_MIN) return `Short queue, about ${s.queueMinutes} min`;
  return `Queue about ${s.queueMinutes} min`;
}
