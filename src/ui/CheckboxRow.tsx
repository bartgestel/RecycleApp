import { Check } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { border, colors } from '@/theme';
import { Card } from './Card';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

type Props = { label: string; hint?: string; checked: boolean; onToggle: () => void };

export function CheckboxRow({ label, hint, checked, onToggle }: Props) {
  return (
    <Card gap={8} padding={0}>
      <PressableScale
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityLabel={hint ? `${label}, ${hint}` : label}
        accessibilityState={{ checked }}
        style={styles.row}
      >
        <View style={[styles.box, { backgroundColor: checked ? colors.mint : colors.white }]}>
          {checked ? <Icon icon={Check} size={20} /> : null}
        </View>
        <Text variant="bodyStrong" style={styles.label}>
          {label}
        </Text>
        {hint ? <Text variant="small">{hint}</Text> : null}
      </PressableScale>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    paddingVertical: 6,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  box: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: border.width,
    borderColor: border.color,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { flex: 1 },
});
