import { router } from 'expo-router';

import { useActivities } from '@/data/queries';
import { Screen } from '@/ui';
import { ActivityCard } from './ActivityCard';
import { LineupHeader } from './LineupHeader';
import { StateNote } from './StateNote';
import { useNow } from './useNow';

const openActivity = (id: string) => router.push({ pathname: '/activity/[id]', params: { id } });

/** Side activities: tournaments and games with spots left and status. */
export function ActivitiesScreen() {
  const at = useNow();
  const activities = useActivities();

  return (
    <Screen header={<LineupHeader segment="activities" at={at} />}>
      {activities.isPending ? <StateNote>Loading activities</StateNote> : null}
      {activities.isError && !activities.data ? (
        <StateNote>Could not load activities. Try again in a moment.</StateNote>
      ) : null}
      {activities.data?.length === 0 ? <StateNote>No activities planned yet.</StateNote> : null}
      {activities.data?.map((a) => (
        <ActivityCard key={a.id} activity={a} onPress={() => openActivity(a.id)} />
      ))}
    </Screen>
  );
}
