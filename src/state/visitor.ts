import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Local, persisted visitor choices. Server data lives in React Query. */
interface VisitorState {
  savedActs: Record<string, boolean>;
  remindActs: Record<string, boolean>;
  /** Pack list overrides by item id. Missing ids use the seed value. */
  packed: Record<string, boolean>;
  plannedActivities: Record<string, boolean>;
  /** Station selected on the map, and whether to highlight the route to it. */
  routeTo: string | null;
  homeReminder: boolean;
  toggleSaved: (actId: string, fallback?: boolean) => void;
  toggleRemind: (actId: string) => void;
  togglePacked: (itemId: string, current: boolean) => void;
  togglePlanned: (activityId: string) => void;
  setRouteTo: (stationId: string | null) => void;
  setHomeReminder: (on: boolean) => void;
}

export const useVisitor = create<VisitorState>()(
  persist(
    (set) => ({
      savedActs: { 'paper-tigers': true },
      remindActs: {},
      packed: {},
      plannedActivities: {},
      routeTo: null,
      homeReminder: false,
      toggleSaved: (id, fallback = false) =>
        set((s) => ({ savedActs: { ...s.savedActs, [id]: !(s.savedActs[id] ?? fallback) } })),
      toggleRemind: (id) =>
        set((s) => ({ remindActs: { ...s.remindActs, [id]: !s.remindActs[id] } })),
      togglePacked: (id, current) => set((s) => ({ packed: { ...s.packed, [id]: !current } })),
      togglePlanned: (id) =>
        set((s) => ({
          plannedActivities: { ...s.plannedActivities, [id]: !s.plannedActivities[id] },
        })),
      setRouteTo: (routeTo) => set({ routeTo }),
      setHomeReminder: (homeReminder) => set({ homeReminder }),
    }),
    {
      name: 'visitor',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ savedActs, remindActs, packed, plannedActivities, homeReminder }) => ({
        savedActs,
        remindActs,
        packed,
        plannedActivities,
        homeReminder,
      }),
    },
  ),
);
