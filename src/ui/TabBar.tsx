import { Map, Music, TrainFront, Users, Wallet } from 'lucide-react-native';

import { BottomBar, type BarItem } from './BottomBar';

export type TabKey = 'map' | 'crew' | 'wallet' | 'travel' | 'lineup';

const items: BarItem<TabKey>[] = [
  { key: 'map', label: 'Map', icon: Map },
  { key: 'crew', label: 'Crew', icon: Users },
  { key: 'wallet', label: 'Wallet', icon: Wallet },
  { key: 'travel', label: 'Travel', icon: TrainFront },
  { key: 'lineup', label: 'Lineup', icon: Music },
];

type Props = { active: TabKey | null; onSelect: (key: TabKey) => void };

export function TabBar({ active, onSelect }: Props) {
  return <BottomBar items={items} active={active} onSelect={onSelect} label="Main" />;
}
