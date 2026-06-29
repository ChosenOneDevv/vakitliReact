import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import duration from 'dayjs/plugin/duration';
import { PrayerName, PrayerTimes } from '@/types/prayer';

dayjs.extend(customParseFormat);
dayjs.extend(duration);

export const PRAYER_ORDER: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export interface NextPrayer {
  name: PrayerName;
  time: dayjs.Dayjs;
  remainingSeconds: number;
}

export function getNextPrayer(times: PrayerTimes): NextPrayer | null {
  const now = dayjs();
  const dateStr = now.format('YYYY-MM-DD');

  for (const name of PRAYER_ORDER) {
    const timeStr = times[name];
    if (!timeStr) continue;
    const prayerTime = dayjs(`${dateStr} ${timeStr}`, 'YYYY-MM-DD HH:mm');
    if (prayerTime.isAfter(now)) {
      return {
        name,
        time: prayerTime,
        remainingSeconds: prayerTime.diff(now, 'second'),
      };
    }
  }
  // All prayers passed — next is fajr tomorrow
  const tomorrowFajr = dayjs(`${dayjs().add(1, 'day').format('YYYY-MM-DD')} ${times.fajr}`, 'YYYY-MM-DD HH:mm');
  return {
    name: 'fajr',
    time: tomorrowFajr,
    remainingSeconds: tomorrowFajr.diff(now, 'second'),
  };
}

export function getCurrentPrayer(times: PrayerTimes): PrayerName | null {
  const now = dayjs();
  const dateStr = now.format('YYYY-MM-DD');
  let current: PrayerName | null = null;

  for (const name of PRAYER_ORDER) {
    const timeStr = times[name];
    if (!timeStr) continue;
    const prayerTime = dayjs(`${dateStr} ${timeStr}`, 'YYYY-MM-DD HH:mm');
    if (prayerTime.isBefore(now) || prayerTime.isSame(now)) {
      current = name;
    }
  }
  return current;
}

export function formatCountdown(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function todayDateString(): string {
  return dayjs().format('YYYY-MM-DD');
}

export function currentYearMonth(): string {
  return dayjs().format('YYYY-MM');
}
