import { router, Tabs } from 'expo-router';

import { StaffTabBar, type StaffTabKey } from '@/ui';

const hrefs = { scan: '/staff/scan', station: '/staff/station' } as const;

export default function StaffLayout() {
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{ headerShown: false }}
      tabBar={({ state }) => {
        const name = state.routes[state.index]?.name;
        const active: StaffTabKey | null = name === 'scan' || name === 'station' ? name : null;
        return <StaffTabBar active={active} onSelect={(key) => router.navigate(hrefs[key])} />;
      }}
    >
      <Tabs.Screen name="scan" />
      <Tabs.Screen name="station" />
    </Tabs>
  );
}
