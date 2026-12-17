import { router } from 'expo-router';

import { now } from '@/domain/clock';
import { Header, Pill, Segmented } from '@/ui';
import { festivalDay } from '../logic';

export type TravelSegment = 'to' | 'home';

const options: { key: TravelSegment; label: string }[] = [
  { key: 'to', label: 'To festival' },
  { key: 'home', label: 'Home' },
];

const hrefs = { to: '/travel', home: '/travel/home' } as const;

/** "Travel" title with the festival day pill. */
export function TravelHeader() {
  const day = festivalDay(now());
  return (
    <Header
      title="Travel"
      right={
        day ? (
          <Pill shadow accessibilityLabel={`Festival day ${day}`}>
            {`Day ${day}`}
          </Pill>
        ) : null
      }
    />
  );
}

/** Route-aware To festival / Home switch. */
export function TravelSegments({ value }: { value: TravelSegment }) {
  return (
    <Segmented
      label="Travel direction"
      options={options}
      value={value}
      onChange={(key) => router.replace(hrefs[key])}
    />
  );
}
