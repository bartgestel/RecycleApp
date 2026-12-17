import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithProviders } from '@/test/renderWithProviders';
import { RewardsScreen } from '../RewardsScreen';
import { TicketsScreen } from '../TicketsScreen';

describe('wallet screens', () => {
  it('shows ticket entries and history', async () => {
    await renderWithProviders(<TicketsScreen />);
    expect(await screen.findByText('4 entries')).toBeTruthy();
    expect(screen.getAllByText('Trash bag handed in')).toHaveLength(2);
    expect(screen.getByText('Fri 22:40, Camping East')).toBeTruthy();
  });

  it('claims an affordable reward and spends Munten', async () => {
    await renderWithProviders(<RewardsScreen />);
    expect(await screen.findByText('Costs 5 Munten · you have 18')).toBeTruthy();
    expect(screen.getByText('4 of 6')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Claim' }));

    expect(
      await screen.findByText('Free drink claimed. Show your bracelet to collect it.'),
    ).toBeTruthy();
    expect(await screen.findByText('Costs 5 Munten · you have 13')).toBeTruthy();
  });
});
