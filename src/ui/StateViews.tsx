import { RefreshCw } from 'lucide-react-native';
import { ActivityIndicator, View } from 'react-native';

import { colors } from '@/theme';
import { Button } from './Button';
import { Card } from './Card';
import { Text } from './Text';

export function LoadingCard({ label = 'Loading' }: { label?: string }) {
  return (
    <Card accessibilityLabel={label}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <ActivityIndicator color={colors.ink} />
        <Text variant="bodyStrong">{label}</Text>
      </View>
    </Card>
  );
}

/** Calm inline error. Never blocks the rest of the screen. */
export function ErrorCard({
  message = 'Could not load this right now.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <Card bg={colors.pink} accessibilityLabel={message}>
      <View style={{ gap: 10 }}>
        <Text variant="bodyStrong">{message}</Text>
        {onRetry ? (
          <Button
            label="Try again"
            variant="secondary"
            icon={RefreshCw}
            height={44}
            onPress={onRetry}
          />
        ) : null}
      </View>
    </Card>
  );
}

export function EmptyCard({ title, sub }: { title: string; sub?: string }) {
  return (
    <Card>
      <Text variant="bodyStrong">{title}</Text>
      {sub ? (
        <Text variant="small" weight="500" muted>
          {sub}
        </Text>
      ) : null}
    </Card>
  );
}
