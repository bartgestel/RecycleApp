import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';
import { BraceletBand, Button, Card, Text } from '@/ui';

type Props = { visible: boolean; braceletId: string; onClose: () => void };

/** Large bracelet view to show at a bar or food stand. */
export function BraceletSheet({ visible, braceletId, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Close"
      />
      <View style={styles.center} pointerEvents="box-none">
        <Card bg={colors.yellow} gap={0} contentStyle={styles.card}>
          <Text variant="tiny">YOUR BRACELET</Text>
          <Text variant="h2">Hold your wrist to the reader</Text>
          <BraceletBand height={64} />
          <Text>Bracelet {braceletId}. Munten are paid straight from your balance.</Text>
          <Button label="Done" onPress={onClose} height={48} />
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(17, 17, 17, 0.4)',
  },
  center: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.screenX },
  card: { padding: 16, gap: 12 },
});
