import { act, fireEvent, screen } from '@testing-library/react-native';

import { renderWithProviders } from '@/test/renderWithProviders';
import { StaffScanScreen } from '../StaffScanScreen';
import { StaffStationScreen } from '../StaffStationScreen';
import { staffQueue } from '../queue/instance';

jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock.js'),
);
let mockUuid = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `test-${++mockUuid}` }));
jest.mock('../queue/storage', () => ({
  createQueueStorage: () => require('../queue/memoryStorage').memoryStorage(),
}));
jest.mock('expo-router', () => {
  const { useEffect } = require('react');
  const router = {
    navigate: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canGoBack: () => true,
  };
  return {
    router,
    useRouter: () => router,
    useLocalSearchParams: () => ({}),
    useIsFocused: () => true,
    useFocusEffect: (cb: () => void | (() => void)) => useEffect(cb, [cb]),
  };
});

describe('staff screens', () => {
  it('reads the bracelet and saves a hand-in on the phone while offline', async () => {
    await renderWithProviders(<StaffScanScreen />);
    expect(await screen.findByText('Bracelet 4F2A')).toBeTruthy();
    expect(await screen.findByText('Team Orange · 6 hand-ins so far')).toBeTruthy();
    expect(screen.getByText('Offline')).toBeTruthy();

    await fireEvent.press(screen.getByRole('radio', { name: 'Cans' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Confirm hand-in' }));

    expect(await screen.findByText('Saved')).toBeTruthy();
    const mine = staffQueue()
      .snapshot()
      .items.filter((h) => !h.id.startsWith('demo-'));
    expect(mine).toEqual([
      expect.objectContaining({ braceletId: '4F2A', item: 'canBag', synced: false }),
    ]);
  });

  it('shows the waiting queue and the last scans on the station screen', async () => {
    await renderWithProviders(<StaffStationScreen />);
    await act(() => staffQueue().ready());
    expect(await screen.findByText(/hand-ins waiting/)).toBeTruthy();
    expect(screen.getByText('Full bags stack')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Request pickup' })).toBeTruthy();
  });
});
