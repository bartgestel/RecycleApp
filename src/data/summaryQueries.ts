import { useQuery } from '@tanstack/react-query';

import { useMe } from './queries';
import { summaryRepo } from './summary';

/** Post-event recap for this visitor. */
export function useSummary() {
  const me = useMe();
  const braceletId = me.data?.braceletId ?? '';
  return useQuery({
    queryKey: ['summary', braceletId] as const,
    queryFn: () => summaryRepo().summary(braceletId),
    enabled: !!braceletId,
  });
}
