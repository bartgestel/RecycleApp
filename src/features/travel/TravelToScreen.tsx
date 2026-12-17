import { ArrowRight, Check } from 'lucide-react-native';
import { router } from 'expo-router';
import { useState } from 'react';

import { useTrips, useWeather } from '@/data/queries';
import { colors } from '@/theme';
import { Icon, IconBox, Row, Screen } from '@/ui';
import { InlineNotice } from './components/InlineNotice';
import { RouteFields } from './components/RouteFields';
import { TravelCredit } from './components/TravelCredit';
import { TravelHeader, TravelSegments } from './components/TravelHeader';
import { TripCard } from './components/TripCard';
import { WeatherNote } from './components/WeatherNote';
import { arrivalWeatherLine, localDate } from './logic';
import { usePackItems } from './usePackItems';

export const DEFAULT_FROM = 'Eindhoven Centraal';
const FESTIVAL_GATE = 'Festival main gate';

export function TravelToScreen() {
  const [from, setFrom] = useState(DEFAULT_FROM);
  const trips = useTrips(from);
  const weather = useWeather();
  const pack = usePackItems();

  const first = trips.data?.[0];
  const weatherLine = first && weather.data ? arrivalWeatherLine(first, weather.data) : null;
  const arrivalDay = first ? localDate(new Date(first.arrive)) : null;
  const arrivalCode = weather.data?.find((d) => d.date === arrivalDay)?.code ?? 0;

  return (
    <Screen header={<TravelHeader />}>
      <TravelSegments value="to" />
      <RouteFields
        from={from}
        to={FESTIVAL_GATE}
        onFromChange={setFrom}
        onSwap={() => router.replace('/travel/home')}
      />

      {trips.isError ? (
        <InlineNotice
          text={
            trips.data
              ? 'Could not refresh journeys. Showing the last times.'
              : 'Journeys are not available right now.'
          }
          onRetry={() => void trips.refetch()}
        />
      ) : null}
      {trips.data?.length === 0 ? <InlineNotice text={`No journeys found from ${from}.`} /> : null}
      {trips.data?.map((trip) => (
        <TripCard key={`${trip.source}-${trip.depart}`} trip={trip} />
      ))}

      {weatherLine ? <WeatherNote code={arrivalCode} text={weatherLine} /> : null}
      {weather.isError && !weather.data ? (
        <InlineNotice
          text="Weather is not available right now."
          onRetry={() => void weather.refetch()}
        />
      ) : null}

      <Row
        title="Pack list"
        subtitle={`${pack.packed} of ${pack.total} packed`}
        onPress={() => router.navigate('/packing')}
        left={<IconBox icon={Check} bg={colors.pink} />}
        right={<Icon icon={ArrowRight} />}
      />
      <TravelCredit />
    </Screen>
  );
}
