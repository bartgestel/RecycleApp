import { View } from 'react-native';

import { colors } from '@/theme';
import { BraceletBand, Card, Pill } from '@/ui';
import { Centered } from './Centered';

/** The linked festival bracelet strip. */
export function BraceletCard() {
  return (
    <Card
      padding={0}
      accessibilityLabel="Festival bracelet, linked"
      contentStyle={{
        paddingVertical: 10,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <View style={{ flex: 1 }}>
        <BraceletBand />
      </View>
      <Centered>
        <Pill bg={colors.mint}>Linked</Pill>
      </Centered>
    </Card>
  );
}
