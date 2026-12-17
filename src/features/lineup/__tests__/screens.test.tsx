import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithProviders } from '@/test/renderWithProviders';
import { ActScreen } from '../ActScreen';
import { ActivitiesScreen } from '../ActivitiesScreen';
import { ActivityScreen } from '../ActivityScreen';
import { LineupScreen } from '../LineupScreen';

const mockRouter = jest.requireMock<{ router: Record<string, jest.Mock> }>('expo-router').router;

beforeEach(() => jest.clearAllMocks());

describe('Lineup', () => {
  it('shows now playing, up next and later tonight and opens the act', async () => {
    await renderWithProviders(<LineupScreen />);
    expect(await screen.findByText('Paper Tigers')).toBeTruthy();
    expect(screen.getByText('Up next')).toBeTruthy();
    expect(screen.getByText('DJ Kora')).toBeTruthy();
    expect(screen.getByText('Later tonight')).toBeTruthy();
    expect(screen.getByText('Velvet Static')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText(/^Playing now: Paper Tigers/));
    expect(mockRouter.navigate).toHaveBeenCalledWith({
      pathname: '/act/[id]',
      params: { id: 'paper-tigers' },
    });
  });

  it('switches to activities with the segmented control', async () => {
    await renderWithProviders(<LineupScreen />);
    await screen.findByText('Paper Tigers');
    await fireEvent.press(screen.getByRole('tab', { name: 'Activities' }));
    expect(mockRouter.navigate).toHaveBeenCalledWith('/lineup/activities');
  });

  it('toggles the save heart', async () => {
    await renderWithProviders(<LineupScreen />);
    const heart = await screen.findByLabelText('Save DJ Kora to my plan');
    expect(heart.props.accessibilityState).toMatchObject({ selected: false });
    await fireEvent.press(heart);
    expect(screen.getByLabelText('Save DJ Kora to my plan').props.accessibilityState).toMatchObject(
      { selected: true },
    );
  });
});

describe('Activities', () => {
  it('lists activities with status and opens chess', async () => {
    await renderWithProviders(<ActivitiesScreen />);
    expect(await screen.findByText('Chess knockout')).toBeTruthy();
    expect(screen.getByText('4 spots')).toBeTruthy();
    expect(screen.getByText('Live soon')).toBeTruthy();
    expect(screen.getByText('Open')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText(/^Chess knockout/));
    expect(mockRouter.navigate).toHaveBeenCalledWith({
      pathname: '/activity/[id]',
      params: { id: 'chess' },
    });
  });
});

describe('Act', () => {
  it('shows details and links to the map', async () => {
    await renderWithProviders(<ActScreen id="paper-tigers" />);
    expect(await screen.findByText('Ends in 55 min')).toBeTruthy();
    expect(screen.getByText('LIVE')).toBeTruthy();
    expect(screen.getByText('3 min walk from you')).toBeTruthy();
    expect(screen.getByText('Crowd: busy')).toBeTruthy();
    expect(await screen.findByText('Sam and Noor are going')).toBeTruthy();
    expect(screen.getByText('Saved to my plan')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Remind me before sets' }));
    expect(screen.getByText('Reminder on')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Show on map' }));
    expect(mockRouter.navigate).toHaveBeenCalledWith('/map');
  });

  it('shows a calm note for an unknown act', async () => {
    await renderWithProviders(<ActScreen id="nope" />);
    expect(await screen.findByText('This act is not in the lineup anymore')).toBeTruthy();
  });
});

describe('Chess', () => {
  it('shows the first match, the bracket and adds to the plan', async () => {
    await renderWithProviders(<ActivityScreen id="chess" />);
    expect(await screen.findByText('Sat 20:00 · Tent 3')).toBeTruthy();
    expect(
      screen.getByText('16 players, 4 places left. Knockout, 10 min per player.'),
    ).toBeTruthy();
    expect(await screen.findByText('You vs Noor')).toBeTruthy();
    expect(screen.getByText('Round 1 · board 4 · 20:00')).toBeTruthy();
    expect(screen.getByText('8 matches · 20:00')).toBeTruthy();
    expect(screen.getByText('1 match · 22:00')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Add to my plan' }));
    expect(screen.getByText('In my plan')).toBeTruthy();
  });
});
