import { defaultSavedActs } from '@/data/mock/seed';
import { useVisitor } from '@/state/visitor';

const defaults = new Set(defaultSavedActs);

/** Saved state of an act in the visitor's plan, with a toggle. Persisted locally. */
export function useSavedAct(actId: string): [boolean, () => void] {
  const fallback = defaults.has(actId);
  const saved = useVisitor((s) => s.savedActs[actId] ?? fallback);
  const toggleSaved = useVisitor((s) => s.toggleSaved);
  return [saved, () => toggleSaved(actId, fallback)];
}
