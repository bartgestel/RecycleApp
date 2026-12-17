import { Text } from './Text';

export function SectionTitle({ children }: { children: string }) {
  return (
    <Text variant="h3" accessibilityRole="header" style={{ paddingBottom: 8 }}>
      {children}
    </Text>
  );
}
