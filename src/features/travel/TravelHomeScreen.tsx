import { Bell, BellRing } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useDepartures, useWeather } from '@/data/queries';
import { formatTime } from '@/domain/time';
import { colors } from '@/theme';
import { Button, Card, Screen, Text } from '@/ui';
import { useVisitor } from '@/state/visitor';
import { DepartureRow } from './components/DepartureRow';
import { InlineNotice } from './components/InlineNotice';
import { TravelCredit } from './components/TravelCredit';
import { TravelHeader, TravelSegments } from './components/TravelHeader';
import { WeatherNote } from './components/WeatherNote';
import {
  durationLabel,
  expectedTime,
  homeForecastNote,
  homeForecastText,
  leavePlan,
  localDate,
} from './logic';
import { homeNow } from './travelClock';

export function TravelHomeScreen() {
  const departures = useDepartures();
  const weather = useWeather();
  const reminder = useVisitor((s) => s.homeReminder);
  const setReminder = useVisitor((s) => s.setHomeReminder);

  const now = homeNow();
  const plan = departures.data ? leavePlan(departures.data, now) : null;
  const upcoming = (departures.data ?? []).filter(
    (d) => expectedTime(d).getTime() >= now.getTime(),
  );
  const forecast = weather.data ? homeForecastNote(weather.data, localDate(now)) : null;
  const eyebrow = plan?.first.source === 'festival' ? 'LEAVE FOR THE SHUTTLE IN' : 'LEAVE IN';
  const remindAt = plan ? formatTime(plan.remindAt) : '';

  return (
    <Screen header={<TravelHeader />}>
      <TravelSegments value="home" />

      {plan ? (
        <>
          <Card
            bg={colors.yellow}
            padding={0}
            contentStyle={styles.hero}
            accessibilityLabel={`Leave in ${durationLabel(plan.leaveInMin)}. ${plan.summary}`}
          >
            <Text variant="small">{eyebrow}</Text>
            <Text variant="hero" size={40}>
              {durationLabel(plan.leaveInMin)}
            </Text>
            <Text variant="body">{plan.summary}</Text>
          </Card>
          <View style={styles.reminderWrap}>
            <Button
              label={reminder ? `Reminder set for ${remindAt}` : `Remind me at ${remindAt}`}
              icon={reminder ? BellRing : Bell}
              onPress={() => setReminder(!reminder)}
              accessibilityHint={reminder ? 'Turns the reminder off' : 'Turns the reminder on'}
            />
          </View>
        </>
      ) : null}

      {departures.isError ? (
        <InlineNotice
          text={
            departures.data
              ? 'Could not refresh departures. Showing the last times.'
              : 'Departures are not available right now.'
          }
          onRetry={() => void departures.refetch()}
        />
      ) : null}
      {departures.data && upcoming.length === 0 ? (
        <InlineNotice text="No more departures tonight." />
      ) : null}
      {upcoming.map((d) => (
        <DepartureRow key={d.id} departure={d} />
      ))}

      {forecast ? (
        <WeatherNote code={forecast.code} text={homeForecastText(forecast)} gap={12} />
      ) : null}
      <TravelCredit />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { paddingVertical: 14, paddingHorizontal: 16, gap: 4 },
  reminderWrap: { alignSelf: 'flex-start', marginBottom: 14, maxWidth: '100%' },
});
