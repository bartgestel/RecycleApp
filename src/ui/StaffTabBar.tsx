import { Nfc, Trash2 } from 'lucide-react-native';

import { BottomBar, type BarItem } from './BottomBar';

export type StaffTabKey = 'scan' | 'station';

const items: BarItem<StaffTabKey>[] = [
  { key: 'scan', label: 'Scan', icon: Nfc },
  { key: 'station', label: 'Station', icon: Trash2 },
];

type Props = { active: StaffTabKey | null; onSelect: (key: StaffTabKey) => void };

export function StaffTabBar({ active, onSelect }: Props) {
  return (
    <BottomBar items={items} active={active} onSelect={onSelect} label="Staff" labelSize={13} />
  );
}
