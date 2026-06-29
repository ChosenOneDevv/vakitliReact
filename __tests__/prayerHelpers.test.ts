import { formatCountdown, PRAYER_ORDER } from '../src/utils/prayerHelpers';

describe('formatCountdown', () => {
  it('formats seconds under 1 hour as MM:SS', () => {
    expect(formatCountdown(0)).toBe('00:00');
    expect(formatCountdown(59)).toBe('00:59');
    expect(formatCountdown(90)).toBe('01:30');
    expect(formatCountdown(3599)).toBe('59:59');
  });

  it('formats seconds 1 hour or more as H:MM:SS', () => {
    expect(formatCountdown(3600)).toBe('1:00:00');
    expect(formatCountdown(3661)).toBe('1:01:01');
    expect(formatCountdown(7322)).toBe('2:02:02');
  });

  it('pads minutes and seconds with leading zero', () => {
    expect(formatCountdown(3601)).toBe('1:00:01');
    expect(formatCountdown(3660)).toBe('1:01:00');
  });
});

describe('PRAYER_ORDER', () => {
  it('contains exactly 6 prayers in correct order', () => {
    expect(PRAYER_ORDER).toEqual(['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']);
  });
});
