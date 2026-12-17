import { useLocalSearchParams } from 'expo-router';

import { ActivityScreen } from '@/features/lineup';

export default function ActivityRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ActivityScreen id={id ?? ''} />;
}
