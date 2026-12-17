import { router } from 'expo-router';

import { useActivities } from '@/data/queries';
import { EmptyCard, ErrorCard, LoadingCard, Screen } from '@/ui';
import { ActivityCard } from './ActivityCard';
import { LineupHeader } from './LineupHeader';
import { useNow } from './useNow';

const openActivity = (id: string) =>
  router.navigate({ pathname: '/activity/[id]', params: { id } });

/** Side activities: tournaments and games with spots left and status. */
export function ActivitiesScreen() {
  const at = useNow();
  const activities = useActivities();

  return (
    <Screen header={<LineupHeader segment="activities" at={at} />}>
      {activities.isPending ? <LoadingCard label="Loading activities" /> : null}
      {activities.isError && !activities.data ? (
        <ErrorCard message="Could not load activities." onRetry={() => activities.refetch()} />
      ) : null}
      {activities.data?.length === 0 ? <EmptyCard title="No activities planned yet" /> : null}
      {activities.data?.map((a) => (
        <ActivityCard key={a.id} activity={a} onPress={() => openActivity(a.id)} />
      ))}
    </Screen>
  );
}
