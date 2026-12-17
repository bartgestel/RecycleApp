import { Card, Text } from '@/ui';

/** Calm inline note for loading, empty and error states. Never blocks the screen. */
export function StateNote({ children }: { children: string }) {
  return (
    <Card accessibilityLabel={children}>
      <Text variant="bodyStrong">{children}</Text>
    </Card>
  );
}
