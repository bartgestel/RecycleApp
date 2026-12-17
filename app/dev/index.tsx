import { router, type Href } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';

import { Header, Icon, Row, Screen, Text } from '@/ui';

const links: { title: string; sub: string; href: Href }[] = [
  { title: 'Component gallery', sub: 'Every UI building block', href: '/dev/gallery' },
  { title: 'Staff mode', sub: 'Scan bracelets at a station', href: '/staff/scan' },
  { title: 'Organizer overview', sub: 'Totals and busiest stations', href: '/organizer' },
  { title: 'Post-event summary', sub: 'Shown after the Sunday draw', href: '/summary' },
];

/** Hidden dev menu. Visitors never see it: there is no link to it in the visitor app. */
export default function DevMenu() {
  return (
    <Screen header={<Header title="Dev menu" back />}>
      <Text style={{ paddingBottom: 12 }}>Hidden entries for staff, organizers and testing.</Text>
      {links.map((l) => (
        <Row
          key={l.title}
          title={l.title}
          subtitle={l.sub}
          right={<Icon icon={ArrowRight} />}
          onPress={() => router.navigate(l.href)}
        />
      ))}
    </Screen>
  );
}
