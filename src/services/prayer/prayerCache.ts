import { storage } from '@/services/encryption/mmkv';
import { PrayerTimes, Location } from '@/types/prayer';
import dayjs from 'dayjs';

const DAILY_TTL_DAYS = 2;
const MONTHLY_TTL_DAYS = 30;
const GEO_TTL_DAYS = 7;

function locKey(lat: number, lon: number): string {
  return `${lat.toFixed(2)}_${lon.toFixed(2)}`;
}

const KEY_DAILY = (lat: number, lon: number, date: string) =>
  `prayer_daily_${locKey(lat, lon)}_${date}`;
const KEY_MONTHLY = (lat: number, lon: number, yearMonth: string) =>
  `prayer_monthly_${locKey(lat, lon)}_${yearMonth}`;
const KEY_LOCATION = 'selected_location';

function withExpiry<T>(data: T, ttlDays: number): string {
  return JSON.stringify({ data, expiry: dayjs().add(ttlDays, 'day').valueOf() });
}

function fromExpiry<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  try {
    const { data, expiry } = JSON.parse(raw);
    if (dayjs().valueOf() > expiry) return null;
    return data as T;
  } catch {
    return null;
  }
}

// ── Location ───────────────────────────────────────────────────────────────
export function saveSelectedLocation(location: Location): void {
  storage.set(KEY_LOCATION, JSON.stringify(location));
}

export function getSelectedLocation(): Location | null {
  const raw = storage.getString(KEY_LOCATION);
  if (!raw) return null;
  try { return JSON.parse(raw) as Location; } catch { return null; }
}

// ── Daily Times ────────────────────────────────────────────────────────────
export function cacheDailyTimes(lat: number, lon: number, times: PrayerTimes): void {
  storage.set(KEY_DAILY(lat, lon, times.date), withExpiry(times, DAILY_TTL_DAYS));
}

export function getCachedDailyTimes(lat: number, lon: number, date: string): PrayerTimes | null {
  return fromExpiry<PrayerTimes>(storage.getString(KEY_DAILY(lat, lon, date)));
}

// ── Monthly Times ──────────────────────────────────────────────────────────
export function cacheMonthlyTimes(lat: number, lon: number, times: PrayerTimes[]): void {
  const yearMonth = times[0]?.date?.substring(0, 7) ?? dayjs().format('YYYY-MM');
  storage.set(KEY_MONTHLY(lat, lon, yearMonth), withExpiry(times, MONTHLY_TTL_DAYS));
}

export function getCachedMonthlyTimes(lat: number, lon: number, yearMonth: string): PrayerTimes[] | null {
  return fromExpiry<PrayerTimes[]>(storage.getString(KEY_MONTHLY(lat, lon, yearMonth)));
}

// ── Countries / Cities / Districts (compat stubs — unused with Aladhan) ───
export function cacheCountries(_data: unknown[]): void {}
export function getCachedCountries<T>(): T[] | null { return null; }
export function cacheCities(_id: number, _data: unknown[]): void {}
export function getCachedCities<T>(_id: number): T[] | null { return null; }
export function cacheDistricts(_id: number, _data: unknown[]): void {}
export function getCachedDistricts<T>(_id: number): T[] | null { return null; }

// ── Prayer Logs (offline-first) ────────────────────────────────────────────
import { PrayerLog, KazaCount } from '@/types/prayer';

const KEY_LOG = (date: string) => `prayer_log_${date}`;
const KEY_KAZA = 'kaza_count';
const KEY_KAZA_PROCESSED = 'kaza_auto_processed';

export function cachePrayerLog(log: PrayerLog): void {
  storage.set(KEY_LOG(log.date), JSON.stringify(log));
}
export function getCachedPrayerLog(date: string): PrayerLog | null {
  const raw = storage.getString(KEY_LOG(date));
  return raw ? JSON.parse(raw) : null;
}

export function cacheKazaCount(kaza: KazaCount): void {
  storage.set(KEY_KAZA, JSON.stringify(kaza));
}
export function getCachedKazaCount(): KazaCount | null {
  const raw = storage.getString(KEY_KAZA);
  return raw ? JSON.parse(raw) : null;
}

export function getKazaAutoProcessedDate(): string | null {
  return storage.getString(KEY_KAZA_PROCESSED) ?? null;
}
export function setKazaAutoProcessedDate(date: string): void {
  storage.set(KEY_KAZA_PROCESSED, date);
}
