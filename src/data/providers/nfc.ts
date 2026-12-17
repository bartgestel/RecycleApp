import type { NfcReader } from '../interfaces';
import { mockNfcReader } from '../mock/repos';

/**
 * Real NFC needs a development build (react-native-nfc-manager is a native module, so it is not in
 * Expo Go or on web). Set EXPO_PUBLIC_REAL_NFC=1 in a dev build to use it.
 */
export function createNfcReader(): NfcReader {
  if (process.env.EXPO_PUBLIC_REAL_NFC === '1') {
    // Loaded lazily so Expo Go and web never touch the native module.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { nativeNfcReader } = require('./nfcNative') as typeof import('./nfcNative');
    return nativeNfcReader();
  }
  return mockNfcReader();
}
