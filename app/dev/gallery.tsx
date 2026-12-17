import { ArrowRight, Recycle, Ticket } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { avatars, colors } from '@/theme';
import {
  Avatar,
  AvatarRow,
  BraceletBand,
  Button,
  Card,
  CheckboxRow,
  Chip,
  Header,
  HeartToggle,
  Icon,
  IconBox,
  Pill,
  ProgressBar,
  Row,
  Screen,
  SectionTitle,
  Segmented,
  StaffTabBar,
  StatTile,
  TabBar,
  Text,
  type StaffTabKey,
  type TabKey,
} from '@/ui';

type Seg = 'a' | 'b' | 'c';

/** Storybook-style overview of every UI building block. */
export default function Gallery() {
  const [chip, setChip] = useState(true);
  const [seg, setSeg] = useState<Seg>('a');
  const [heart, setHeart] = useState(false);
  const [checked, setChecked] = useState(true);
  const [tab, setTab] = useState<TabKey>('map');
  const [staffTab, setStaffTab] = useState<StaffTabKey>('scan');

  return (
    <Screen header={<Header title="Gallery" back />}>
      <SectionTitle>Text</SectionTitle>
      <Card>
        <Text variant="h1">Title 32</Text>
        <Text variant="h3">Section title 18</Text>
        <Text variant="bodyStrong">Body strong 16</Text>
        <Text>Body 14</Text>
        <Text variant="tiny">TINY 12</Text>
      </Card>

      <SectionTitle>Pills and chips</SectionTitle>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <Pill shadow>Day 2</Pill>
        <Pill bg={colors.yellow}>+1 ticket</Pill>
        <Pill bg={colors.mint} icon={Ticket}>
          Open
        </Pill>
        <Chip label="Stations" selected={chip} onPress={() => setChip(!chip)} />
        <Chip label="Food" selected={!chip} onPress={() => setChip(!chip)} />
      </View>

      <SectionTitle>Segmented</SectionTitle>
      <Segmented<Seg>
        label="Example"
        value={seg}
        onChange={setSeg}
        options={[
          { key: 'a', label: 'Munten' },
          { key: 'b', label: 'Tickets' },
          { key: 'c', label: 'Rewards' },
        ]}
      />

      <SectionTitle>Buttons</SectionTitle>
      <View style={{ gap: 10, marginBottom: 12 }}>
        <Button label="Show route" icon={ArrowRight} onPress={() => undefined} />
        <Button label="Secondary" variant="secondary" onPress={() => undefined} />
        <Button label="I am here, tap bracelet" variant="accent" shadow onPress={() => undefined} />
      </View>

      <SectionTitle>Progress</SectionTitle>
      <Card bg={colors.yellow}>
        <ProgressBar value={0.62} label="Team goal" fill={colors.orange} />
        <View style={{ height: 10 }} />
        <ProgressBar value={0.4} label="Thin" thin height={12} />
      </Card>

      <SectionTitle>Rows</SectionTitle>
      <Row
        title="Food court station"
        subtitle="2 min · open until 23:00"
        left={<IconBox icon={Recycle} />}
        right={<Pill bg={colors.yellow}>Go</Pill>}
        onPress={() => undefined}
      />
      <Row
        title="Sam is at Big Tree"
        subtitle="3 min walk"
        left={<Avatar initial="S" bg={avatars.S} />}
        right={<HeartToggle saved={heart} onToggle={() => setHeart(!heart)} />}
      />
      <CheckboxRow
        label="Reusable cup"
        hint="Refills for free"
        checked={checked}
        onToggle={() => setChecked(!checked)}
      />

      <SectionTitle>Avatars, bracelet, stats</SectionTitle>
      <Card>
        <AvatarRow
          people={[
            { initial: 'S', color: avatars.S, name: 'Sam' },
            { initial: 'N', color: avatars.N, name: 'Noor' },
            { initial: 'L', color: avatars.L, name: 'Luca' },
          ]}
        />
        <View style={{ height: 10 }} />
        <BraceletBand />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
          <Icon icon={Recycle} />
          <Text>Icon</Text>
        </View>
      </Card>
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
        <StatTile value="9" label="Hand-ins" bg={colors.mint} />
        <StatTile value="7" label="Tickets" bg={colors.pink} />
        <StatTile value="31" label="Munten" bg={colors.orange} />
      </View>

      <SectionTitle>Bars</SectionTitle>
      <View style={{ marginHorizontal: -20, gap: 12 }}>
        <TabBar active={tab} onSelect={setTab} />
        <StaffTabBar active={staffTab} onSelect={setStaffTab} />
      </View>
    </Screen>
  );
}
