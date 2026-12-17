import type { QueryClient } from '@tanstack/react-query';
import { fireEvent, screen } from '@testing-library/react-native';

import { useVisitor } from '@/state/visitor';
import { renderWithProviders } from '@/test/renderWithProviders';
import { PackingScreen } from '../PackingScreen';

describe('PackingScreen', () => {
  let client: QueryClient | null = null;
  // useWeather keeps a 60 minute gc timer. Clear the cache so Jest can exit.
  afterEach(() => client?.clear());
  beforeEach(() => useVisitor.setState({ packed: {} }));

  it('shows progress and the rain hint, and persists a checkbox', async () => {
    client = (await renderWithProviders(<PackingScreen />)).client;
    expect(await screen.findByText('Sunday has 60% rain. Pack a rain jacket.')).toBeTruthy();
    expect(screen.getByText('3 of 7')).toBeTruthy();

    const jacket = screen.getByRole('checkbox', { name: 'Rain jacket, Sun' });
    expect(jacket.props.accessibilityState).toMatchObject({ checked: false });
    await fireEvent.press(jacket);

    expect(await screen.findByText('4 of 7')).toBeTruthy();
    expect(useVisitor.getState().packed).toEqual({ p4: true });
  });
});
