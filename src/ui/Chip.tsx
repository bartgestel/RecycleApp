import { StyleSheet } from 'react-native';

import { border, colors, layout, radius } from '@/theme';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

type Props = { label: string; selected: boolean; onPress: () => void };

/** Toggle chip. Selected chips are ink with white text. */
export function Chip({ label, selected, onPress }: Props) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[styles.chip, { backgroundColor: selected ? colors.ink : colors.white }]}
    >
      <Text
        variant="body"
        weight="700"
        color={selected ? colors.white : colors.ink}
        numberOfLines={1}
      >
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: 14,
    borderRadius: radius.chip,
    borderWidth: border.width,
    borderColor: border.color,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
