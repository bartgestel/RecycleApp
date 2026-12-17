import { router } from 'expo-router';

import { useActs } from '@/data/queries';
import { EmptyCard, ErrorCard, LoadingCard, Screen, SectionTitle } from '@/ui';
import { LineupHeader } from './LineupHeader';
import { LineupRow } from './LineupRow';
import { NowPlayingCard } from './NowPlayingCard';
import { groupLineup } from './logic';
import { useNow } from './useNow';

const openAct = (id: string) => router.navigate({ pathname: '/act/[id]', params: { id } });

/** Music lineup: now playing, up next and later tonight. */
export function LineupScreen() {
  const at = useNow();
  const acts = useActs();
  const groups = acts.data ? groupLineup(acts.data, at) : null;

  return (
    <Screen header={<LineupHeader segment="music" at={at} />}>
      {acts.isPending ? <LoadingCard label="Loading the lineup" /> : null}
      {acts.isError && !acts.data ? (
        <ErrorCard message="Could not load the lineup." onRetry={() => acts.refetch()} />
      ) : null}
      {groups?.now ? (
        <NowPlayingCard
          act={groups.now}
          at={at}
          onPress={() => groups.now && openAct(groups.now.id)}
        />
      ) : null}
      {groups && groups.upNext.length > 0 ? <SectionTitle>Up next</SectionTitle> : null}
      {groups?.upNext.map((a) => (
        <LineupRow key={a.id} act={a} onPress={() => openAct(a.id)} />
      ))}
      {groups && groups.later.length > 0 ? <SectionTitle>Later tonight</SectionTitle> : null}
      {groups?.later.map((a) => (
        <LineupRow key={a.id} act={a} onPress={() => openAct(a.id)} />
      ))}
      {groups && !groups.now && groups.upNext.length === 0 && groups.later.length === 0 ? (
        <EmptyCard title="No more sets today" sub="See you tomorrow." />
      ) : null}
    </Screen>
  );
}
