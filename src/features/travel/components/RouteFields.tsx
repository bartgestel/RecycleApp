import { ArrowUpDown } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { border, colors, typography } from '@/theme';
import { fontFamily } from '@/theme/fontFamily';
import { Card, Icon, PressableScale, Text } from '@/ui';

type Props = {
  from: string;
  to: string;
  onFromChange: (from: string) => void;
  onSwap: () => void;
};

/** From and to fields with the yellow swap button. The from field is editable. */
export function RouteFields({ from, to, onFromChange, onSwap }: Props) {
  const [draft, setDraft] = useState(from);

  const commit = () => {
    const next = draft.trim();
    if (next && next !== from) onFromChange(next);
    setDraft(next || from);
  };

  return (
    <Card padding={12} contentStyle={styles.row}>
      <View style={styles.fields}>
        <View>
          <Text variant="tiny">FROM</Text>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={commit}
            onBlur={commit}
            returnKeyType="search"
            accessibilityLabel="From"
            maxFontSizeMultiplier={1.3}
            style={styles.input}
          />
        </View>
        <View style={styles.divider}>
          <Text variant="tiny">TO</Text>
          <Text variant="bodyStrong">{to}</Text>
        </View>
      </View>
      <PressableScale
        onPress={onSwap}
        accessibilityRole="button"
        accessibilityLabel="Swap from and to"
        accessibilityHint="Shows journeys home"
        style={styles.swap}
      >
        <Icon icon={ArrowUpDown} size={24} />
      </PressableScale>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  fields: { flex: 1, gap: 10 },
  input: {
    fontFamily: fontFamily('700'),
    fontSize: typography.bodyStrong.size,
    color: colors.ink,
    padding: 0,
    minHeight: 24,
  },
  divider: { borderTopWidth: border.width, borderTopColor: border.color, paddingTop: 8 },
  swap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: border.width,
    borderColor: border.color,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
