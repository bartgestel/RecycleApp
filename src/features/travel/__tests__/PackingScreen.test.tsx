import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { PackingScreen } from '../PackingScreen';
import { useVisitor } from '@/state/visitor';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@expo-google-fonts/outfit', () => ({
  Outfit_500Medium: 1,
  Outfit_700Bold: 2,
  Outfit_800ExtraBold: 3,
  useFonts: () => [true],
}));
jest.mock(
  'lucide-react-native',
  () => new Proxy({}, { get: (_t, key) => (key === '__esModule' ? true : () => null) }),
);
jest.mock('expo-router', () => ({
  router: { navigate: jest.fn(), back: jest.fn(), canGoBack: () => true, replace: jest.fn() },
  useIsFocused: () => true,
}));
jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return { SafeAreaView: View };
});

function wrap(children: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('PackingScreen', () => {
  beforeEach(() => useVisitor.setState({ packed: {} }));

  it('shows progress and the rain hint, and persists a checkbox', async () => {
    await render(wrap(<PackingScreen />));
    expect(await screen.findByText('Sunday has 60% rain. Pack a rain jacket.')).toBeTruthy();
    expect(screen.getByText('3 of 7')).toBeTruthy();

    const jacket = screen.getByRole('checkbox', { name: 'Rain jacket, Sun' });
    expect(jacket.props.accessibilityState).toMatchObject({ checked: false });
    await fireEvent.press(jacket);

    expect(await screen.findByText('4 of 7')).toBeTruthy();
    expect(useVisitor.getState().packed).toEqual({ p4: true });
  });
});
