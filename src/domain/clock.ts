// The demo runs at a fixed moment on festival Saturday so the mock data matches the designs.
// Set EXPO_PUBLIC_REAL_CLOCK=1 to use the device clock.

export const DEMO_NOW = '2027-07-17T15:20:00.000Z'; // Sat 17:20 festival time

let override: Date | null = null;

export function now(): Date {
  if (override) return new Date(override);
  if (process.env.EXPO_PUBLIC_REAL_CLOCK === '1') return new Date();
  return new Date(DEMO_NOW);
}

/** Test helper. Pass null to reset. */
export function setNow(date: Date | null): void {
  override = date;
}

/** The festival has ended after the Sunday draw. */
export const FESTIVAL_END = '2027-07-18T19:00:00.000Z'; // Sun 21:00 festival time

export function festivalEnded(at: Date = now()): boolean {
  return at.getTime() >= new Date(FESTIVAL_END).getTime();
}
