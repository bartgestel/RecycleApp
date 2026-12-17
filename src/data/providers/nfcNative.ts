import NfcManager, { NfcTech } from 'react-native-nfc-manager';

import type { NfcReader } from '../interfaces';

/** Reads the bracelet tag id with react-native-nfc-manager. Dev build only. */
export function nativeNfcReader(): NfcReader {
  let started = false;
  const ensureStarted = async () => {
    if (!started) {
      await NfcManager.start();
      started = true;
    }
  };
  return {
    async isSupported() {
      return NfcManager.isSupported();
    },
    async readBracelet() {
      await ensureStarted();
      try {
        await NfcManager.requestTechnology(NfcTech.NfcA);
        const tag = await NfcManager.getTag();
        if (!tag?.id) throw new Error('No bracelet id');
        return tag.id.slice(-4).toUpperCase();
      } finally {
        await NfcManager.cancelTechnologyRequest().catch(() => undefined);
      }
    },
    async cancel() {
      await NfcManager.cancelTechnologyRequest().catch(() => undefined);
    },
  };
}
