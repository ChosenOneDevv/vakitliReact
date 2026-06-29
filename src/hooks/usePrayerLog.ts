import { useCallback, useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { PrayerLog } from '@/types/prayer';
import { useAuthStore } from '@/store/authStore';
import { usePrayerStore } from '@/store/prayerStore';
import {
  cachePrayerLog,
  getCachedPrayerLog,
} from '@/services/prayer/prayerCache';
import { savePrayerLog, getPrayerLog } from '@/services/firebase/firestore';

const FARD_PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;

export function emptyLog(date: string): PrayerLog {
  return {
    date,
    fajr: { fard: false, sunnah: false },
    dhuhr: { fard: false, sunnah: false },
    asr: { fard: false },
    maghrib: { fard: false, sunnah: false },
    isha: { fard: false, witr: false },
  };
}

export function countFardPrayed(log: PrayerLog): number {
  return FARD_PRAYERS.filter(p => (log[p] as any).fard).length;
}

export function usePrayerLog() {
  const { user } = useAuthStore();
  const { todayLog, setTodayLog } = usePrayerStore();
  const today = dayjs().format('YYYY-MM-DD');

  // Week history: last 7 days
  const [weekLogs, setWeekLogs] = useState<PrayerLog[]>([]);

  useEffect(() => {
    // Load today from MMKV
    const cached = getCachedPrayerLog(today);
    if (cached) setTodayLog(cached);

    // Load week history from MMKV
    const logs: PrayerLog[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD');
      const log = getCachedPrayerLog(date);
      logs.push(log ?? emptyLog(date));
    }
    setWeekLogs(logs);

    // Sync today from Firestore (background)
    if (user) {
      getPrayerLog(user.uid, today).then(log => {
        if (log) {
          setTodayLog(log);
          cachePrayerLog(log);
        }
      }).catch(() => {});
    }
  }, [today]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = useCallback((prayer: keyof Omit<PrayerLog, 'date'>, field: string) => {
    const base = todayLog ?? emptyLog(today);
    const prayerEntry = base[prayer] as Record<string, boolean>;
    const updated: PrayerLog = {
      ...base,
      [prayer]: { ...prayerEntry, [field]: !prayerEntry[field] },
    };
    setTodayLog(updated);
    cachePrayerLog(updated);

    // Update week history for today
    setWeekLogs(prev => prev.map(l => l.date === today ? updated : l));

    // Background Firestore sync
    if (user) {
      savePrayerLog(user.uid, updated).catch(() => {});
    }
  }, [todayLog, today, user, setTodayLog]);

  const log = todayLog ?? emptyLog(today);
  const streak = computeStreak(weekLogs);

  return { log, toggle, weekLogs, streak };
}

function computeStreak(logs: PrayerLog[]): number {
  let streak = 0;
  for (let i = logs.length - 1; i >= 0; i--) {
    if (countFardPrayed(logs[i]) === 5) streak++;
    else break;
  }
  return streak;
}
