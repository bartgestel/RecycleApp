import { useEffect, useState } from 'react';

import { now } from '@/domain/clock';

/** Current festival time, refreshed every 30 seconds so progress and labels stay fresh. */
export function useNow(intervalMs = 30_000): Date {
  const [value, setValue] = useState(now);
  useEffect(() => {
    const id = setInterval(() => setValue(now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return value;
}
