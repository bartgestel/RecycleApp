import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';

import { border, colors, spacing } from '@/theme';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

type Props = {
  title: string;
  /** Show a back button. Pass an href to go to a fixed screen, or true to go back in history. */
  back?: Href | true;
  right?: ReactNode;
  onTitleLongPress?: () => void;
};

export function Header({ title, back, right, onTitleLongPress }: Props) {
  const goBack = () => {
    if (back === true) {
      if (router.canGoBack()) router.back();
      else router.replace('/map');
    } else if (back) {
      router.navigate(back);
    }
  };

  return (
    <View style={[styles.wrap, back ? styles.withBack : styles.plain]}>
      {back ? (
        <PressableScale
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={styles.back}
        >
          <Icon icon={ChevronLeft} size={22} />
        </PressableScale>
      ) : null}
      {onTitleLongPress ? (
        <Pressable
          onLongPress={onTitleLongPress}
          delayLongPress={600}
          accessibilityRole="header"
          accessibilityHint="Long press for staff and organizer tools"
          style={styles.title}
        >
          <Text variant="h1" size={back ? 28 : 32}>
            {title}
          </Text>
        </Pressable>
      ) : (
        <Text variant="h1" size={back ? 28 : 32} accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
      )}
      {right ? <View>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screenX,
    paddingBottom: 12,
    gap: 12,
  },
  plain: { paddingTop: spacing.headerTop, justifyContent: 'space-between' },
  withBack: { paddingTop: 20 },
  title: { flex: 1 },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: border.width,
    borderColor: border.color,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
