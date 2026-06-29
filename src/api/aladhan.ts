import axios, { AxiosError } from 'axios';
import dayjs from 'dayjs';
import { PrayerTimes, AppError, AppErrorCode } from '@/types/prayer';
import { Madhab } from '@/types/prayer';

const client = axios.create({ baseURL: 'https://api.aladhan.com/v1', timeout: 12000 });

// Simple retry: up to 2 retries on network/timeout errors
client.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as typeof error.config & { _retryCount?: number };
  if (!config) return Promise.reject(error);
  config._retryCount = (config._retryCount ?? 0) + 1;
  const isRetryable = !error.response || error.code === 'ECONNABORTED';
  if (isRetryable && config._retryCount <= 2) {
    await new Promise(r => setTimeout(r, config._retryCount! * 500));
    return client(config);
  }
  return Promise.reject(error);
});

export function classifyAxiosError(error: unknown): AppError {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') return { code: 'timeout', message: error.message };
    if (!error.response) return { code: 'network', message: error.message };
    const code: AppErrorCode = error.response.status >= 500 ? 'server' : 'unknown';
    return { code, message: error.message };
  }
  return { code: 'unknown', message: error instanceof Error ? error.message : String(error) };
}

// Method 3 = Muslim World League (global)
// School 1 = Hanafi (Asr), 0 = Standard
const METHOD = 3;

interface AladhanTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  [key: string]: string;
}

interface AladhanDateInfo {
  readable?: string;
  gregorian?: { date?: string };
}

interface AladhanEntry {
  timings: AladhanTimings;
  date: AladhanDateInfo;
}

interface AladhanDayResponse {
  data: AladhanEntry;
}

interface AladhanMonthResponse {
  data: AladhanEntry[];
}

function madhhabToSchool(madhab: Madhab): 0 | 1 {
  return madhab === 'hanafi' ? 1 : 0;
}

function normalizeTime(t: string): string {
  return t.split(' ')[0]; // "05:30 (EET)" → "05:30"
}

function normalizeDMY(date: string): string {
  // "01-01-2024" → "2024-01-01"
  const parts = date.split('-');
  if (parts.length !== 3) return date;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function normalizeEntry(entry: AladhanEntry): PrayerTimes {
  const timings = entry.timings;
  const rawDate = entry.date?.gregorian?.date ?? entry.date?.readable ?? '';
  return {
    date: normalizeDMY(rawDate),
    fajr: normalizeTime(timings.Fajr),
    sunrise: normalizeTime(timings.Sunrise),
    dhuhr: normalizeTime(timings.Dhuhr),
    asr: normalizeTime(timings.Asr),
    maghrib: normalizeTime(timings.Maghrib),
    isha: normalizeTime(timings.Isha),
  };
}

export async function getDailyPrayerTimes(
  latitude: number,
  longitude: number,
  madhab: Madhab,
): Promise<PrayerTimes> {
  const timestamp = dayjs().unix();
  const res = await client.get<AladhanDayResponse>(`/timings/${timestamp}`, {
    params: { latitude, longitude, method: METHOD, school: madhhabToSchool(madhab) },
  });
  return normalizeEntry(res.data.data);
}

export async function getMonthlyPrayerTimes(
  latitude: number,
  longitude: number,
  madhab: Madhab,
  year = dayjs().year(),
  month = dayjs().month() + 1,
): Promise<PrayerTimes[]> {
  const res = await client.get<AladhanMonthResponse>(`/calendar/${year}/${month}`, {
    params: { latitude, longitude, method: METHOD, school: madhhabToSchool(madhab) },
  });
  return (res.data.data ?? []).map(normalizeEntry);
}
