import { Nfc } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import type { TeamName } from '@/domain/types';
import { border, colors, radius } from '@/theme';
import { Button, Card, Icon, Pill, Text } from '@/ui';

type Props =
  | { state: 'waiting' }
  | { state: 'error'; onRetry: () => void }
  | {
      state: 'read';
      braceletId: string;
      team: TeamName | null;
      handIns: number | null;
    };

function subtitle(team: TeamName | null, handIns: number | null): string {
  if (handIns === null) return 'Looking up bracelet';
  const count = `${handIns} hand-in${handIns === 1 ? '' : 's'} so far`;
  return team ? `Team ${team} · ${count}` : count;
}

/** Shows the bracelet that was tapped, or asks for a tap. */
export function BraceletCard(props: Props) {
  const read = props.state === 'read';
  const title = read
    ? `Bracelet ${props.braceletId}`
    : props.state === 'error'
      ? 'Could not read'
      : 'Tap a bracelet';
  const sub = read
    ? subtitle(props.team, props.handIns)
    : props.state === 'error'
      ? 'Ask the visitor to hold it still'
      : 'Hold it against the back of this phone';

  return (
    <Card
      bg={read ? colors.mint : colors.white}
      padding={14}
      gap={14}
      accessibilityLabel={`${title}. ${sub}`}
      contentStyle={styles.row}
    >
      <View style={styles.icon}>
        <Icon icon={Nfc} size={22} />
      </View>
      <View style={styles.text}>
        <Text variant="h2">{title}</Text>
        <Text variant="body" weight="700">
          {sub}
        </Text>
      </View>
      {props.state === 'error' ? (
        <Button label="Try again" variant="secondary" height={44} onPress={props.onRetry} />
      ) : (
        <View style={styles.pill}>
          <Pill>{read ? 'Read' : 'Waiting'}</Pill>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 56,
    height: 56,
    borderWidth: border.width,
    borderColor: border.color,
    borderRadius: radius.iconBox,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, minWidth: 0 },
  pill: { justifyContent: 'center' },
});
