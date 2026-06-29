export type AppErrorCode = 'network' | 'timeout' | 'server' | 'unknown';

export interface AppError {
  code: AppErrorCode;
  message: string;
}

export type PrayerName = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type Madhab = 'hanafi' | 'shafi' | 'maliki' | 'hanbali';

export interface PrayerTimes {
  date: string; // YYYY-MM-DD
  fajr: string; // HH:mm
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

export interface PrayerLog {
  date: string;
  fajr: { fard: boolean; sunnah: boolean };
  dhuhr: { fard: boolean; sunnah: boolean };
  asr: { fard: boolean };
  maghrib: { fard: boolean; sunnah: boolean };
  isha: { fard: boolean; witr: boolean };
}

export interface KazaCount {
  fajr: { total: number; paid: number };
  dhuhr: { total: number; paid: number };
  asr: { total: number; paid: number };
  maghrib: { total: number; paid: number };
  isha: { total: number; paid: number };
  witr: { total: number; paid: number };
}

export interface Location {
  city: string;
  district?: string;
  country: string;
  latitude: number;
  longitude: number;
  countryCode?: string;
}

export interface NotificationSettings {
  enabled: boolean;
  fajr: PrayerNotificationConfig;
  dhuhr: PrayerNotificationConfig;
  asr: PrayerNotificationConfig;
  maghrib: PrayerNotificationConfig;
  isha: PrayerNotificationConfig;
  azanStyle: 'turkey' | 'egypt' | 'saudi';
  persistentCountdown: boolean;
}

export interface PrayerNotificationConfig {
  atTime: boolean;
  beforeMinutes: number | null;
  azanSound: boolean;
}
