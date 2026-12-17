import { Card, Text } from '@/ui';

type Props = { value: string; label: string; bg: string };

/** Smaller stat tile (24px value) used on the Organizer overview. */
export function OrganizerStat({ value, label, bg }: Props) {
  return (
    <Card
      bg={bg}
      gap={0}
      padding={0}
      style={{ flex: 1 }}
      accessibilityLabel={`${value} ${label}`}
      contentStyle={{ paddingVertical: 10, paddingHorizontal: 8, alignItems: 'center', gap: 2 }}
    >
      <Text variant="stat" size={24}>
        {value}
      </Text>
      <Text variant="tiny">{label}</Text>
    </Card>
  );
}
