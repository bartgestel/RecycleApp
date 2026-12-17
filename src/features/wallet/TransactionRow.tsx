import { CircleDollarSign, Droplet, RefreshCw, Ticket } from 'lucide-react-native';

import { formatDayTime } from '@/domain/time';
import type { Transaction } from '@/domain/types';
import { colors } from '@/theme';
import { IconBox, Pill, Row, type IconComponent } from '@/ui';
import { Centered } from './Centered';
import { signedAmount } from './format';

function iconFor(t: Transaction): { icon: IconComponent; bg: string } {
  if (t.kind === 'ticket') return { icon: Ticket, bg: colors.pink };
  if (t.amount < 0) return { icon: CircleDollarSign, bg: colors.pink };
  if (t.item === 'canBag') return { icon: RefreshCw, bg: colors.orange };
  return { icon: Droplet, bg: colors.orange };
}

function pillBg(t: Transaction): string {
  if (t.amount < 0) return colors.white;
  return t.kind === 'ticket' ? colors.yellow : colors.mint;
}

/** One wallet history line: icon, title, "Sat 14:20, Food court", amount pill. */
export function TransactionRow({ transaction: t }: { transaction: Transaction }) {
  const { icon, bg } = iconFor(t);
  const amount = signedAmount(t.amount);
  const unit = t.kind === 'ticket' ? (Math.abs(t.amount) === 1 ? 'ticket' : 'tickets') : 'Munten';
  const subtitle = `${formatDayTime(t.at)}, ${t.place}`;
  return (
    <Row
      title={t.title}
      subtitle={subtitle}
      left={<IconBox icon={icon} bg={bg} />}
      right={
        <Centered>
          <Pill bg={pillBg(t)}>{amount}</Pill>
        </Centered>
      }
      accessibilityLabel={`${t.title}, ${subtitle}, ${amount} ${unit}`}
    />
  );
}
