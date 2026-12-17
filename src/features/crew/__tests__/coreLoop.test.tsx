import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { renderWithProviders } from '@/test/renderWithProviders';
import { StationScreen } from '@/features/station/StationScreen';
import { CrewScreen } from '../CrewScreen';
import { CheckInScreen } from '../CheckInScreen';

describe('core loop', () => {
  it('hands in a bag at a station and credits the team and wallet', async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ id: 's2' });
    const { repos } = await renderWithProviders(<StationScreen />);

    const before = await repos.wallet.wallet('4F2A');
    await act(async () => {
      await fireEvent.press(await screen.findByLabelText('I am here, tap bracelet'));
    });

    await waitFor(() =>
      expect(router.navigate).toHaveBeenCalledWith(
        expect.objectContaining({ pathname: '/hand-in' }),
      ),
    );
    const after = await repos.wallet.wallet('4F2A');
    expect(after.tickets).toBe(before.tickets + 1);
    const orange = (await repos.festival.teams()).find((t) => t.id === 'orange');
    expect(orange?.bags).toBe(125);
  });

  it('shows team progress and friends on Crew', async () => {
    await renderWithProviders(<CrewScreen />);
    expect((await screen.findAllByText('Team Orange')).length).toBeGreaterThan(0);
    expect(await screen.findByText('124 of 200 bags · your hand-ins: 6')).toBeTruthy();
    expect(await screen.findByText('At Big Tree · 5 min ago')).toBeTruthy();
    expect(screen.getByLabelText('Team goal').props.accessibilityValue).toMatchObject({ now: 62 });
  });

  it('checks in at a meet point and opens Crew', async () => {
    const { repos } = await renderWithProviders(<CheckInScreen />);
    await fireEvent.press(await screen.findByLabelText('Main gate, Noor is here'));
    await act(async () => {
      await fireEvent.press(screen.getByLabelText('Check in at Main gate'));
    });
    await waitFor(() => expect(router.navigate).toHaveBeenCalledWith('/crew'));
    const mine = (await repos.checkIns.active()).find((c) => c.userId === 'me');
    expect(mine?.meetPointId).toBe('m2');
  });
});
