import { RefreshCw } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';
import { Card, Icon, PressableScale, Text } from '@/ui';

type Props = { text: string; onRetry?: () => void };

/** Calm inline message for a failed refresh. Never blocks the screen. */
export function InlineNotice({ text, onRetry }: Props) {
  return (
    <Card padding={0} gap={10} shadow={false} contentStyle={styles.row}>
      <Text variant="small" weight="500" style={styles.text} accessibilityLiveRegion="polite">
        {text}
      </Text>
      {onRetry ? (
        <PressableScale
          onPress={onRetry}
          accessibilityRole="button"
          accessibilityLabel="Try again"
          style={styles.retry}
        >
          <Icon icon={RefreshCw} size={20} />
        </PressableScale>
      ) : (
        <View />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 4,
    paddingLeft: 14,
    paddingRight: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.white,
  },
  text: { flex: 1 },
  retry: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
