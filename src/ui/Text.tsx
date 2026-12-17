import { Text as RNText, type TextProps, type TextStyle } from 'react-native';

import { colors, typography } from '@/theme';
import { fontFamily, type FontWeight } from '@/theme/fontFamily';

export type TextVariant =
  'h1' | 'hero' | 'stat' | 'h2' | 'h3' | 'bodyStrong' | 'body' | 'small' | 'tiny';

type Props = TextProps & {
  variant?: TextVariant;
  size?: number;
  weight?: FontWeight;
  color?: string;
  muted?: boolean;
  align?: TextStyle['textAlign'];
};

export function Text({
  variant = 'body',
  size,
  weight,
  color,
  muted,
  align,
  style,
  ...rest
}: Props) {
  const spec = typography[variant];
  const fontSize = size ?? spec.size;
  const lineHeightFactor = 'lineHeight' in spec ? spec.lineHeight : 1.3;
  return (
    <RNText
      maxFontSizeMultiplier={1.3}
      style={[
        {
          fontFamily: fontFamily(weight ?? (spec.weight as FontWeight)),
          fontSize,
          lineHeight: Math.round(fontSize * lineHeightFactor),
          color: color ?? (muted ? colors.textMuted : colors.ink),
          textAlign: align,
        },
        style,
      ]}
      {...rest}
    />
  );
}
