import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { border, colors } from '@/theme';

type Props = {
  /** 0..1 */
  value: number;
  label: string;
  fill?: string;
  height?: number;
  /** Thin variant (2px border, small radius) used in leaderboards. */
  thin?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function ProgressBar({
  value,
  label,
  fill = colors.yellow,
  height = 18,
  thin,
  style,
}: Props) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: pct, text: `${pct}%` }}
      style={[
        styles.track,
        {
          height,
          borderRadius: thin ? 6 : height,
          borderWidth: thin ? 2 : border.width,
        },
        style,
      ]}
    >
      <View style={{ width: `${pct}%`, height: '100%', backgroundColor: fill }} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderColor: border.color,
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
});
