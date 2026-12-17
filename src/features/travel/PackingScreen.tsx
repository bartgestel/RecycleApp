import { View } from 'react-native';

import { useWeather } from '@/data/queries';
import { now } from '@/domain/clock';
import { CheckboxRow, Header, Pill, ProgressBar, Screen } from '@/ui';
import { InlineNotice } from './components/InlineNotice';
import { TravelCredit } from './components/TravelCredit';
import { WeatherNote } from './components/WeatherNote';
import { localDate, packingHint, rainiestDay } from './logic';
import { usePackItems } from './usePackItems';

export function PackingScreen() {
  const { items, packed, total, toggle, query } = usePackItems();
  const weather = useWeather();
  const today = localDate(now());
  const wet = weather.data ? rainiestDay(weather.data, today) : null;

  return (
    <Screen
      header={
        <Header
          title="Pack list"
          back="/travel"
          right={
            <Pill accessibilityLabel={`${packed} of ${total} packed`}>
              {`${packed} of ${total}`}
            </Pill>
          }
        />
      }
    >
      {weather.data ? (
        <WeatherNote code={wet?.code ?? 0} text={packingHint(weather.data, today)} />
      ) : null}
      <View style={{ marginBottom: 12 }}>
        <ProgressBar value={total ? packed / total : 0} label="Packed" height={16} />
      </View>
      {query.isError && !query.data ? (
        <InlineNotice
          text="The pack list is not available right now."
          onRetry={() => void query.refetch()}
        />
      ) : null}
      {items.map((item) => (
        <CheckboxRow
          key={item.id}
          label={item.label}
          hint={item.hint}
          checked={item.packed}
          onToggle={() => toggle(item.id, item.packed)}
        />
      ))}
      <TravelCredit transit={false} />
    </Screen>
  );
}
