import { router } from 'expo-router';
import { Check, Flag } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useCheckInMutation, useCheckOutMutation, useMe } from '@/data/queries';
import { useCrewLocations } from '@/features/map/useMapData';
import { border, colors } from '@/theme';
import {
  Avatar,
  Button,
  Card,
  ErrorCard,
  Header,
  Icon,
  IconBox,
  LoadingCard,
  PressableScale,
  Screen,
  Text,
} from '@/ui';

export function CheckInScreen() {
  const me = useMe();
  const crew = useCrewLocations();
  const checkIn = useCheckInMutation();
  const checkOut = useCheckOutMutation();
  const [picked, setPicked] = useState<string | null>(null);

  const selectedId = picked ?? crew.mine?.meetPointId ?? crew.meetPoints[0]?.id ?? null;
  const selected = crew.meetPoints.find((m) => m.id === selectedId);

  const confirm = () => {
    if (!selected || !me.data) return;
    checkIn.mutate(
      { userId: me.data.userId, meetPointId: selected.id },
      { onSuccess: () => router.navigate('/crew') },
    );
  };

  return (
    <Screen header={<Header title="Check in" back="/map" />}>
      <Text size={15} style={{ paddingBottom: 14 }}>
        Pick a meet point. Your crew sees it for 2 hours. This is not live location.
      </Text>

      {crew.isLoading ? <LoadingCard label="Loading meet points" /> : null}
      {crew.isError ? <ErrorCard message="Meet points could not load." /> : null}

      <View accessibilityRole="radiogroup" accessibilityLabel="Meet points">
        {crew.meetPoints.map((m) => {
          const isSelected = m.id === selectedId;
          const here = crew.friendsAt.filter((f) => f.meetPoint.id === m.id);
          return (
            <PressableScale
              key={m.id}
              onPress={() => setPicked(m.id)}
              accessibilityRole="radio"
              accessibilityLabel={`${m.name}${here.length ? `, ${here.map((f) => f.friend.name).join(' and ')} is here` : ''}`}
              accessibilityState={{ checked: isSelected }}
            >
              <Card bg={isSelected ? colors.yellow : colors.white} padding={12}>
                <View style={styles.row}>
                  <IconBox icon={Flag} bg={colors.pink} size={48} iconSize={24} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text variant="h2" size={20}>
                      {m.name}
                    </Text>
                    {here.length ? (
                      here.map((f) => (
                        <View key={f.friend.id} style={styles.friend}>
                          <Avatar initial={f.friend.initial} bg={f.friend.color} size={24} />
                          <Text variant="small">{`${f.friend.name} is here`}</Text>
                        </View>
                      ))
                    ) : (
                      <Text variant="small" weight="500" muted>
                        {`${m.walkMinutes} min walk`}
                      </Text>
                    )}
                  </View>
                  <View
                    style={[
                      styles.radio,
                      { backgroundColor: isSelected ? colors.ink : colors.white },
                    ]}
                  >
                    {isSelected ? <Icon icon={Check} size={16} color={colors.white} /> : null}
                  </View>
                </View>
              </Card>
            </PressableScale>
          );
        })}
      </View>

      {selected ? (
        <Button
          label={checkIn.isPending ? 'Checking in' : `Check in at ${selected.name}`}
          icon={Flag}
          disabled={checkIn.isPending}
          onPress={confirm}
          style={{ marginTop: 6, marginBottom: 10 }}
        />
      ) : null}
      {checkIn.isError ? (
        <ErrorCard message="Check in failed. Try again." onRetry={confirm} />
      ) : null}

      {crew.mine && me.data ? (
        <Button
          label="Check out"
          variant="secondary"
          height={44}
          onPress={() => me.data && checkOut.mutate(me.data.userId)}
        />
      ) : (
        <Text variant="small" align="center">
          You can check out any time
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  friend: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  radio: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: border.width,
    borderColor: border.color,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
