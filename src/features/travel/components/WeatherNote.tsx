import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { colors } from '@/theme';
import { Card, Icon, Text, type IconComponent } from '@/ui';
import { weatherKind, type WeatherKind } from '../logic';

const icons: Record<WeatherKind, IconComponent> = {
  sun: Sun,
  partly: CloudSun,
  cloud: Cloud,
  fog: CloudFog,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
};

type Props = { code: number; text: string; gap?: number };

/** Mint card with a weather icon and one line of advice. */
export function WeatherNote({ code, text, gap }: Props) {
  return (
    <Card
      bg={colors.mint}
      padding={0}
      gap={gap}
      accessibilityLabel={text}
      contentStyle={styles.row}
    >
      <Icon icon={icons[weatherKind(code)]} size={26} />
      <Text variant="body" weight="700" style={styles.text}>
        {text}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  text: { flex: 1 },
});
