// Festival local time helpers. The festival runs in Europe/Amsterdam summer time (UTC+2).
// Times are formatted with a fixed offset so the output never depends on the device time zone.

export const FESTIVAL_UTC_OFFSET_MIN = 120;

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

function local(iso: string | Date): Date {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return new Date(d.getTime() + FESTIVAL_UTC_OFFSET_MIN * 60_000);
}

const pad = (n: number) => String(n).padStart(2, '0');

/** "17:24" */
export function formatTime(iso: string | Date): string {
  const d = local(iso);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

/** "Sat" */
export function formatDay(iso: string | Date): string {
  return DAYS[local(iso).getUTCDay()];
}

/** "Sat 14:20" */
export function formatDayTime(iso: string | Date): string {
  return `${formatDay(iso)} ${formatTime(iso)}`;
}

export function minutesBetween(from: string | Date, to: string | Date): number {
  const a = typeof from === 'string' ? new Date(from) : from;
  const b = typeof to === 'string' ? new Date(to) : to;
  return Math.round((b.getTime() - a.getTime()) / 60_000);
}

/** "5 min ago", "1 h ago" */
export function agoLabel(iso: string, now: Date): string {
  const m = Math.max(0, minutesBetween(iso, now));
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  return `${Math.floor(m / 60)} h ago`;
}
