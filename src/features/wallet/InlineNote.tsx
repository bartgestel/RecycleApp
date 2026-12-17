import { Text } from '@/ui';

/** Calm inline message for loading, empty and error states. Never blocks the screen. */
export function InlineNote({ children }: { children: string }) {
  return (
    <Text muted accessibilityLiveRegion="polite" style={{ paddingVertical: 8 }}>
      {children}
    </Text>
  );
}
