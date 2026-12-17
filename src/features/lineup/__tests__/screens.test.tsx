import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ActScreen } from '../ActScreen';
import { ActivitiesScreen } from '../ActivitiesScreen';
import { ActivityScreen } from '../ActivityScreen';
import { LineupScreen } from '../LineupScreen';

const mockRouter = jest.requireMock<{ router: Record<string, jest.Mock> }>('expo-router').router;

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), navigate: jest.fn(), back: jest.fn(), canGoBack: jest.fn() },
}));
// lucide ships ESM (.mjs) that jest does not transform. Icons are decorative, so stub them.
jest.mock('lucide-react-native', () => new Proxy({}, { get: () => () => null }));
jest.mock('@expo-google-fonts/outfit', () => ({}));
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const clients: QueryClient[] = [];

function renderScreen(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  clients.push(client);
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={client}>{ui}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => jest.clearAllMocks());
afterEach(() => clients.splice(0).forEach((c) => c.clear()));

describe('Lineup', () => {
  it('shows now playing, up next and later tonight and opens the act', async () => {
    await renderScreen(<LineupScreen />);
    expect(await screen.findByText('Paper Tigers')).toBeTruthy();
    expect(screen.getByText('Up next')).toBeTruthy();
    expect(screen.getByText('DJ Kora')).toBeTruthy();
    expect(screen.getByText('Later tonight')).toBeTruthy();
    expect(screen.getByText('Velvet Static')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText(/^Playing now: Paper Tigers/));
    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: '/act/[id]',
      params: { id: 'paper-tigers' },
    });
  });

  it('switches to activities with the segmented control', async () => {
    await renderScreen(<LineupScreen />);
    await screen.findByText('Paper Tigers');
    await fireEvent.press(screen.getByRole('tab', { name: 'Activities' }));
    expect(mockRouter.navigate).toHaveBeenCalledWith('/lineup/activities');
  });

  it('toggles the save heart', async () => {
    await renderScreen(<LineupScreen />);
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
    await renderScreen(<ActivitiesScreen />);
    expect(await screen.findByText('Chess knockout')).toBeTruthy();
    expect(screen.getByText('4 spots')).toBeTruthy();
    expect(screen.getByText('Live soon')).toBeTruthy();
    expect(screen.getByText('Open')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText(/^Chess knockout/));
    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: '/activity/[id]',
      params: { id: 'chess' },
    });
  });
});

describe('Act', () => {
  it('shows details and links to the map', async () => {
    await renderScreen(<ActScreen id="paper-tigers" />);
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
    await renderScreen(<ActScreen id="nope" />);
    expect(await screen.findByText('This act is not in the lineup anymore.')).toBeTruthy();
  });
});

describe('Chess', () => {
  it('shows the first match, the bracket and adds to the plan', async () => {
    await renderScreen(<ActivityScreen id="chess" />);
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
