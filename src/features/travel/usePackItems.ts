import { useMemo } from 'react';

import { usePackList } from '@/data/queries';
import { useVisitor } from '@/state/visitor';
import { mergePacked, packProgress } from './logic';

/** Pack list from the server with the visitor's persisted checkbox choices applied. */
export function usePackItems() {
  const query = usePackList();
  const overrides = useVisitor((s) => s.packed);
  const toggle = useVisitor((s) => s.togglePacked);
  const items = useMemo(() => mergePacked(query.data ?? [], overrides), [query.data, overrides]);
  return { ...packProgress(items), items, toggle, query };
}
