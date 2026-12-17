import { router } from 'expo-router';
import { View } from 'react-native';

import { formatDayTime } from '@/domain/time';
import { spacing } from '@/theme';
import { Header, Pill, Segmented } from '@/ui';

type Segment = 'music' | 'activities';

const hrefs = { music: '/lineup', activities: '/lineup/activities' } as const;

/** Title with the festival clock and the Music / Activities switch. */
export function LineupHeader({ segment, at }: { segment: Segment; at: Date }) {
  const time = formatDayTime(at);
  return (
    <View>
      <Header
        title="Lineup"
        right={
          <Pill shadow accessibilityLabel={`Festival time ${time}`}>
            {time}
          </Pill>
        }
      />
      <View style={{ paddingHorizontal: spacing.screenX }}>
        <Segmented
          label="Lineup type"
          value={segment}
          options={[
            { key: 'music', label: 'Music' },
            { key: 'activities', label: 'Activities' },
          ]}
          onChange={(key) => router.navigate(hrefs[key])}
        />
      </View>
    </View>
  );
}
