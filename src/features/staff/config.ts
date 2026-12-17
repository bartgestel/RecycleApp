/** The station this staff phone is set up for. Set on site when the phone is handed out. */
export const STAFF_STATION_ID = 's2';

/**
 * Demo mode follows the demo clock: it seeds the offline queue with the hand-ins from the designs
 * and starts with signal simulated off, so the screens match the designs. EXPO_PUBLIC_REAL_CLOCK=1
 * turns it off.
 */
export const demoMode = process.env.EXPO_PUBLIC_REAL_CLOCK !== '1';
