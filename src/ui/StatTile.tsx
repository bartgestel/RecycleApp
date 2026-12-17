import { colors } from '@/theme';
import { Card } from './Card';
import { Text } from './Text';

type Props = { value: string; label: string; bg?: string };

export function StatTile({ value, label, bg = colors.white }: Props) {
  return (
    <Card
      bg={bg}
      gap={0}
      padding={0}
      style={{ flex: 1 }}
      accessibilityLabel={`${value} ${label}`}
      contentStyle={{ paddingVertical: 12, paddingHorizontal: 8, alignItems: 'center', gap: 2 }}
    >
      <Text variant="stat">{value}</Text>
      <Text variant="tiny">{label}</Text>
    </Card>
  );
}
