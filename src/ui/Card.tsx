import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { border, colors, hardShadow, radius, spacing } from '@/theme';
import { PressableScale } from './PressableScale';

type Props = {
  children: ReactNode;
  bg?: string;
  /** Inner padding. Defaults to the token card padding. */
  padding?: number;
  /** Vertical gap below the card. 12 between cards, 10 inside lists. */
  gap?: number;
  shadow?: boolean;
  rounded?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'link';
};

/** White card with a 3px ink border and a hard 4px offset shadow drawn as a sibling view. */
export function Card({
  children,
  bg = colors.white,
  padding = spacing.cardPadding,
  gap = spacing.cardGap,
  shadow = true,
  rounded = radius.card,
  style,
  contentStyle,
  onPress,
  accessibilityLabel,
  accessibilityRole,
}: Props) {
  const body = (
    <>
      {shadow ? (
        <View
          pointerEvents="none"
          style={[styles.shadow, { borderRadius: rounded, backgroundColor: hardShadow.color }]}
        />
      ) : null}
      <View
        style={[
          styles.content,
          {
            backgroundColor: bg,
            borderRadius: rounded,
            paddingVertical: padding,
            paddingHorizontal: padding,
          },
          contentStyle,
        ]}
      >
        {children}
      </View>
    </>
  );

  if (onPress) {
    return (
      <PressableScale
        onPress={onPress}
        accessibilityRole={accessibilityRole ?? 'button'}
        accessibilityLabel={accessibilityLabel}
        style={[styles.wrap, { marginBottom: gap }, style]}
      >
        {body}
      </PressableScale>
    );
  }
  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={[styles.wrap, { marginBottom: gap }, style]}
    >
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  shadow: {
    position: 'absolute',
    top: hardShadow.y,
    left: hardShadow.x,
    right: -hardShadow.x,
    bottom: -hardShadow.y,
  },
  content: {
    borderWidth: border.width,
    borderColor: border.color,
    overflow: 'hidden',
  },
});
