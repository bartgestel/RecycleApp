import { Heart } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { border, colors } from '@/theme';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

type Props = { saved: boolean; onToggle: () => void; label?: string };

export function HeartToggle({ saved, onToggle, label = 'Save to my plan' }: Props) {
  return (
    <PressableScale
      onPress={onToggle}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: saved }}
      style={[styles.button, { backgroundColor: saved ? colors.orange : colors.white }]}
    >
      <Icon icon={Heart} size={22} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: border.width,
    borderColor: border.color,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
