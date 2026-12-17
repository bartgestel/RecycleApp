import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { border, colors, radius } from '@/theme';
import { Icon, type IconComponent } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'accent';

type Props = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconComponent;
  height?: number;
  fontSize?: number;
  disabled?: boolean;
  /** Hard shadow, used on hero actions. */
  shadow?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

const palette: Record<ButtonVariant, { bg: string; fg: string }> = {
  primary: { bg: colors.ink, fg: colors.white },
  secondary: { bg: colors.white, fg: colors.ink },
  accent: { bg: colors.yellow, fg: colors.ink },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  height = 52,
  fontSize = 16,
  disabled,
  shadow,
  accessibilityHint,
  style,
}: Props) {
  const { bg, fg } = palette[variant];
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      style={[styles.wrap, disabled && styles.disabled, style]}
    >
      {shadow ? <View pointerEvents="none" style={styles.shadow} /> : null}
      <View style={[styles.button, { minHeight: height, backgroundColor: bg }]}>
        {icon ? <Icon icon={icon} size={22} color={fg} /> : null}
        <Text variant="bodyStrong" size={fontSize} color={fg} align="center">
          {label}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  disabled: { opacity: 0.5 },
  shadow: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: -4,
    bottom: -4,
    borderRadius: radius.button,
    backgroundColor: colors.ink,
  },
  button: {
    borderRadius: radius.button,
    borderWidth: border.width,
    borderColor: border.color,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
});
