import { agoLabel, formatDayTime, formatTime } from '../time';

describe('festival time', () => {
  it('formats in festival local time regardless of device zone', () => {
    expect(formatTime('2027-07-17T15:24:00.000Z')).toBe('17:24');
    expect(formatDayTime('2027-07-16T20:40:00.000Z')).toBe('Fri 22:40');
  });

  it('labels elapsed time', () => {
    expect(agoLabel('2027-07-17T15:15:00.000Z', new Date('2027-07-17T15:20:00.000Z'))).toBe(
      '5 min ago',
    );
  });
});
