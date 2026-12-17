import { router, Tabs } from 'expo-router';

import { hiddenTabRoutes, tabForRoute, tabHref } from '@/navigation/tabRoutes';
import { TabBar } from '@/ui';

export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{ headerShown: false }}
      tabBar={({ state }) => (
        <TabBar
          active={tabForRoute(state.routes[state.index]?.name ?? '')}
          onSelect={(key) => router.navigate(tabHref[key])}
        />
      )}
    >
      <Tabs.Screen name="map" />
      <Tabs.Screen name="crew" />
      <Tabs.Screen name="wallet" />
      <Tabs.Screen name="travel" />
      <Tabs.Screen name="lineup" />
      {hiddenTabRoutes.map((name) => (
        <Tabs.Screen key={name} name={name} options={{ href: null }} />
      ))}
    </Tabs>
  );
}
