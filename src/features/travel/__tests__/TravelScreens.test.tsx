import type { QueryClient } from '@tanstack/react-query';
import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import { useVisitor } from '@/state/visitor';
import { renderWithProviders } from '@/test/renderWithProviders';
import { TravelHomeScreen } from '../TravelHomeScreen';
import { TravelToScreen } from '../TravelToScreen';

describe('Travel screens', () => {
  let client: QueryClient | null = null;
  // useWeather keeps a 60 minute gc timer. Clear the cache so Jest can exit.
  afterEach(() => client?.clear());
  beforeEach(() => useVisitor.setState({ homeReminder: false, packed: {} }));

  it('lists journeys, the arrival weather and the pack list', async () => {
    client = (await renderWithProviders(<TravelToScreen />)).client;
    expect(await screen.findByText('11:12 to 11:58')).toBeTruthy();
    expect(screen.getByText('Fastest')).toBeTruthy();
    expect(await screen.findByText('Sat 12:00 · 21° and sunny, no rain')).toBeTruthy();
    expect(await screen.findByText('3 of 7 packed')).toBeTruthy();
    expect(screen.getByText('Day 2')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: /^Pack list/ }));
    expect(router.navigate).toHaveBeenCalledWith('/packing');
    await fireEvent.press(screen.getByRole('tab', { name: 'Home' }));
    expect(router.replace).toHaveBeenCalledWith('/travel/home');
  });

  it('tells you when to leave and sets a reminder', async () => {
    client = (await renderWithProviders(<TravelHomeScreen />)).client;
    expect(await screen.findByText('23 min')).toBeTruthy();
    expect(screen.getByText('Shuttle 22:10, then NS Sprinter 22:41')).toBeTruthy();
    expect(screen.getByText('+3 min')).toBeTruthy();
    expect(await screen.findByText('Sunday: 60% rain, take a jacket')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Remind me at 21:40' }));
    expect(useVisitor.getState().homeReminder).toBe(true);
    expect(screen.getByRole('button', { name: 'Reminder set for 21:40' })).toBeTruthy();
  });
});
