import { View } from 'react-native';

import { Avatar } from './Avatar';

export type AvatarPerson = { initial: string; color: string; name: string };

type Props = { people: AvatarPerson[]; size?: number };

/** Overlapping avatars, used for "friends here" and "friends going". */
export function AvatarRow({ people, size = 28 }: Props) {
  return (
    <View
      accessible
      accessibilityLabel={people.map((p) => p.name).join(', ')}
      style={{ flexDirection: 'row' }}
    >
      {people.map((p, i) => (
        <View key={p.name} style={{ marginLeft: i === 0 ? 0 : -size / 4 }}>
          <Avatar initial={p.initial} bg={p.color} size={size} />
        </View>
      ))}
    </View>
  );
}
