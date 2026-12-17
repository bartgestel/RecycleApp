import { now } from '@/domain/clock';

/**
 * The Home screen design shows the evening, when people head home (Sat 21:27 festival time).
 * The rest of the demo runs at Sat 17:20, so in demo mode this screen uses its own fixed moment.
 * With EXPO_PUBLIC_REAL_CLOCK=1 it follows the device clock like every other screen.
 */
export const DEMO_HOME_NOW = '2027-07-17T19:27:00.000Z';

export function homeNow(): Date {
  return process.env.EXPO_PUBLIC_REAL_CLOCK === '1' ? now() : new Date(DEMO_HOME_NOW);
}
