import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';
import { create } from 'zustand';

import { demoMode } from '../config';
import type { Connectivity } from './connectivity';

/**
 * Lets staff simulate losing signal, so the offline flow can be shown and tested on site. In demo
 * mode it starts on, to match the designs.
 */
export const useSimulatedOffline = create<{ on: boolean; toggle: () => void }>()((set) => ({
  on: demoMode,
  toggle: () => set((s) => ({ on: !s.on })),
}));

const reachable = (s: NetInfoState) => s.isConnected === true && s.isInternetReachable !== false;

let instance: Connectivity | null = null;

/** NetInfo combined with the simulated offline switch. */
export function appConnectivity(): Connectivity {
  if (instance) return instance;
  let network = true;
  const listeners = new Set<(online: boolean) => void>();
  const online = () => network && !useSimulatedOffline.getState().on;
  let last = online();
  const update = () => {
    const next = online();
    if (next === last) return;
    last = next;
    for (const l of listeners) l(next);
  };
  NetInfo.addEventListener((s) => {
    network = reachable(s);
    update();
  });
  useSimulatedOffline.subscribe(update);

  instance = {
    isOnline: online,
    subscribe(listener) {
      listeners.add(listener);
      listener(online());
      return () => listeners.delete(listener);
    },
  };
  return instance;
}
