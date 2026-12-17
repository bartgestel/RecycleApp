import { StyleSheet, View } from 'react-native';

import { border, colors, radius } from '@/theme';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export type SegmentedOption<K extends string> = { key: K; label: string };

type Props<K extends string> = {
  options: SegmentedOption<K>[];
  value: K;
  onChange: (key: K) => void;
  label: string;
};

/** Segmented control. Route-aware screens pass the current route as value and navigate in onChange. */
export function Segmented<K extends string>({ options, value, onChange, label }: Props<K>) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} style={styles.wrap}>
      {options.map((o, i) => {
        const selected = o.key === value;
        return (
          <PressableScale
            key={o.key}
            onPress={() => !selected && onChange(o.key)}
            accessibilityRole="tab"
            accessibilityLabel={o.label}
            accessibilityState={{ selected }}
            style={[
              styles.item,
              i > 0 && styles.divider,
              { backgroundColor: selected ? colors.ink : colors.white },
            ]}
          >
            <Text variant="bodyStrong" size={15} color={selected ? colors.white : colors.ink}>
              {o.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    borderWidth: border.width,
    borderColor: border.color,
    borderRadius: radius.segmented,
    overflow: 'hidden',
    backgroundColor: colors.white,
    marginBottom: 12,
  },
  item: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  divider: { borderLeftWidth: border.width, borderLeftColor: border.color },
});
