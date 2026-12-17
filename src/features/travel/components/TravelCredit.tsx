import { Text } from '@/ui';

/** Data source credit required by NS, 9292 and Open-Meteo (CC BY 4.0). */
export function TravelCredit({ transit = true }: { transit?: boolean }) {
  const text = transit
    ? 'Times from NS and 9292. Weather by Open-Meteo.'
    : 'Weather by Open-Meteo.';
  return (
    <Text variant="tiny" weight="500" muted align="center" style={{ paddingTop: 8 }}>
      {text}
    </Text>
  );
}
