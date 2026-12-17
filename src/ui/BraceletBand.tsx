import { Nfc } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';

import { border, colors } from '@/theme';
import { Icon } from './Icon';

type Props = { height?: number };

/** Striped festival bracelet with the NFC chip on the right. */
export function BraceletBand({ height = 44 }: Props) {
  return (
    <View
      accessible
      accessibilityLabel="Festival bracelet"
      style={[styles.band, { height, borderRadius: height / 2 }]}
    >
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <Pattern
            id="stripes"
            width={20}
            height={20}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <Rect width={10} height={20} fill={colors.yellow} />
            <Rect x={10} width={10} height={20} fill={colors.white} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#stripes)" />
      </Svg>
      <View style={styles.chip}>
        <Icon icon={Nfc} size={14} color={colors.white} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    borderWidth: border.width,
    borderColor: border.color,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
  },
  chip: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
