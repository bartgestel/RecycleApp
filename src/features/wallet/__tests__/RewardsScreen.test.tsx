import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import { createRepos, setRepos } from '@/data/repos';
import { RewardsScreen } from '../RewardsScreen';
import { TicketsScreen } from '../TicketsScreen';

jest.mock('expo-router', () => ({ router: { replace: jest.fn(), navigate: jest.fn() } }));
// Icons and fonts are not needed to test behaviour, and their ESM builds are not transformed by jest.
jest.mock(
  'lucide-react-native',
  () => new Proxy({}, { get: (_t, key) => (key === '__esModule' ? false : () => null) }),
);
jest.mock('@expo-google-fonts/outfit', () => ({
  Outfit_500Medium: 'Outfit_500Medium',
  Outfit_700Bold: 'Outfit_700Bold',
  Outfit_800ExtraBold: 'Outfit_800ExtraBold',
}));
jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual('react-native');
  return { SafeAreaView: View };
});

async function renderWithQuery(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { gcTime: Infinity },
    },
  });
  return await render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

beforeEach(() => setRepos(createRepos()));
afterAll(() => setRepos(null));

describe('wallet screens', () => {
  it('shows ticket entries and history', async () => {
    await renderWithQuery(<TicketsScreen />);
    expect(await screen.findByText('4 entries')).toBeTruthy();
    expect(screen.getAllByText('Trash bag handed in')).toHaveLength(2);
    expect(screen.getByText('Fri 22:40, Camping East')).toBeTruthy();
  });

  it('claims an affordable reward and spends Munten', async () => {
    await renderWithQuery(<RewardsScreen />);
    expect(await screen.findByText('Costs 5 Munten · you have 18')).toBeTruthy();
    expect(screen.getByText('4 of 6')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Claim' }));

    expect(
      await screen.findByText('Free drink claimed. Show your bracelet to collect it.'),
    ).toBeTruthy();
    expect(await screen.findByText('Costs 5 Munten · you have 13')).toBeTruthy();
  });
});
