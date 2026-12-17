import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Card } from './Card';
import { Text } from './Text';

type Props = {
  title: string;
  subtitle?: string;
  /** Left slot: an IconBox or Avatar. */
  left?: ReactNode;
  /** Right slot: a Pill, chevron or toggle. */
  right?: ReactNode;
  bg?: string;
  gap?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
};

/** Card row: icon box, title, subtitle, right slot. Grows with dynamic type. */
export function Row({
  title,
  subtitle,
  left,
  right,
  bg,
  gap = 10,
  onPress,
  accessibilityLabel,
}: Props) {
  return (
    <Card
      bg={bg}
      gap={gap}
      padding={0}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel ?? (subtitle ? `${title}, ${subtitle}` : title)}
      contentStyle={{
        paddingVertical: 10,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      {left}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="bodyStrong">{title}</Text>
        {subtitle ? (
          <Text variant="small" weight="500" muted>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ? <View>{right}</View> : null}
    </Card>
  );
}
