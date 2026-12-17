import { StyleSheet, View } from 'react-native';

import { border, colors, radius } from '@/theme';
import { Icon, PressableScale, Text, type IconComponent } from '@/ui';

type Props = {
  label: string;
  icon: IconComponent;
  onPress: () => void;
  bg?: string;
  /** Stretch to the full width. Otherwise the button hugs its label like the designs. */
  block?: boolean;
  /** Set for toggles (save, remind) so screen readers announce the state. */
  selected?: boolean;
  accessibilityHint?: string;
};

/** 52px action button in any accent color, used for the plan, remind and map actions. */
export function ActionButton({
  label,
  icon,
  onPress,
  bg = colors.white,
  block,
  selected,
  accessibilityHint,
}: Props) {
  const fg = bg === colors.ink ? colors.white : colors.ink;
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={selected === undefined ? undefined : { selected }}
      style={[styles.wrap, block ? styles.block : styles.hug]}
    >
      <View style={[styles.button, { backgroundColor: bg }]}>
        <Icon icon={icon} size={22} color={fg} />
        <Text variant="bodyStrong" color={fg}>
          {label}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 10 },
  hug: { alignSelf: 'flex-start' },
  block: { alignSelf: 'stretch' },
  button: {
    minHeight: 52,
    borderRadius: radius.button,
    borderWidth: border.width,
    borderColor: border.color,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 18,
  },
});
