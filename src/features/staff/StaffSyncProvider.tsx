import { useQueryClient } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';

import { invalidateAfterHandIn } from '@/data/queries';
import { staffKeys } from './hooks';
import { appConnectivity } from './queue/appConnectivity';
import { startAutoSync } from './queue/autoSync';
import { staffQueue } from './queue/instance';

/** Runs the background sync while staff mode is open and refreshes data the sync changed. */
export function StaffSyncProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  useEffect(() => {
    const queue = staffQueue();
    const stop = startAutoSync(queue, appConnectivity());
    const off = queue.onSynced((synced) => {
      const bracelets = new Set(synced.map((h) => h.braceletId));
      for (const id of bracelets) {
        void invalidateAfterHandIn(qc, id);
        void qc.invalidateQueries({ queryKey: staffKeys.bracelet(id) });
      }
    });
    return () => {
      stop();
      off();
    };
  }, [qc]);
  return <>{children}</>;
}
