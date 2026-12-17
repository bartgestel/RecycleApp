import { useLocalSearchParams } from 'expo-router';

import { ActScreen } from '@/features/lineup';

export default function ActRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ActScreen id={id ?? ''} />;
}
