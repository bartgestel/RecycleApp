import { router } from 'expo-router';

import { useActs } from '@/data/queries';
import { Screen, SectionTitle } from '@/ui';
import { LineupHeader } from './LineupHeader';
import { LineupRow } from './LineupRow';
import { NowPlayingCard } from './NowPlayingCard';
import { StateNote } from './StateNote';
import { groupLineup } from './logic';
import { useNow } from './useNow';

const openAct = (id: string) => router.push({ pathname: '/act/[id]', params: { id } });

/** Music lineup: now playing, up next and later tonight. */
export function LineupScreen() {
  const at = useNow();
  const acts = useActs();
  const groups = acts.data ? groupLineup(acts.data, at) : null;

  return (
    <Screen header={<LineupHeader segment="music" at={at} />}>
      {acts.isPending ? <StateNote>Loading the lineup</StateNote> : null}
      {acts.isError && !acts.data ? (
        <StateNote>Could not load the lineup. Try again in a moment.</StateNote>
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
        <StateNote>No more sets today. See you tomorrow.</StateNote>
      ) : null}
    </Screen>
  );
}
