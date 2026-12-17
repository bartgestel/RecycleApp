import { BusFront, TrainFront } from 'lucide-react-native';
import { View } from 'react-native';

import type { Departure } from '@/domain/types';
import { colors } from '@/theme';
import { IconBox, Pill, Row } from '@/ui';
import { departureStatus, departureSubtitle } from '../logic';

/** Next departure with a live status pill: "On time" (mint) or "+3 min" (pink). */
export function DepartureRow({ departure }: { departure: Departure }) {
  const status = departureStatus(departure);
  const train = departure.source === 'ns';
  const subtitle = departureSubtitle(departure);
  return (
    <Row
      title={departure.title}
      subtitle={subtitle}
      accessibilityLabel={`${departure.title}, ${subtitle}, ${status.late ? `${status.label} late` : status.label}`}
      left={
        <IconBox
          icon={train ? TrainFront : BusFront}
          bg={train ? colors.yellow : colors.mint}
          size={48}
          iconSize={24}
        />
      }
      right={
        <View style={{ alignSelf: 'center' }}>
          <Pill bg={status.late ? colors.pink : colors.mint}>{status.label}</Pill>
        </View>
      }
    />
  );
}
