import { useCallback, useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { usePrayerStore } from '@/store/prayerStore';
import { useSettingsStore } from '@/store/settingsStore';
import { getDailyPrayerTimes, getMonthlyPrayerTimes, classifyAxiosError } from '@/api/aladhan';
import {
  cacheDailyTimes,
  cacheMonthlyTimes,
  getCachedDailyTimes,
  getCachedMonthlyTimes,
  getSelectedLocation,
  saveSelectedLocation,
} from '@/services/prayer/prayerCache';
import {
  getNextPrayer,
  getCurrentPrayer,
  formatCountdown,
  todayDateString,
  currentYearMonth,
} from '@/utils/prayerHelpers';
import { NextPrayer } from '@/utils/prayerHelpers';
import { PrayerName } from '@/types/prayer';
import { hasNotificationPermission } from '@/services/notifications/permissions';
import { schedulePrayerNotifications } from '@/services/notifications/scheduler';

export function usePrayerTimes() {
  const {
    todayTimes, setTodayTimes,
    monthlyTimes, setMonthlyTimes,
    location, setLocation,
    setLoading, setError,
  } = usePrayerStore();
  const { madhab, notifications } = useSettingsStore();
  const { t, i18n } = useTranslation();

  const [nextPrayer, setNextPrayer] = useState<NextPrayer | null>(null);
  const [currentPrayer, setCurrentPrayer] = useState<PrayerName | null>(null);
  const [countdown, setCountdown] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Hydrate location from cache if store is empty
  const activeLocation = location ?? getSelectedLocation();
  useEffect(() => {
    if (!location && activeLocation) {
      setLocation(activeLocation);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadTimes = useCallback(async (lat: number, lon: number) => {
    setLoading(true);
    setError(null);
    const today = todayDateString();
    const yearMonth = currentYearMonth();

    try {
      // Daily
      let daily = getCachedDailyTimes(lat, lon, today);
      if (!daily) {
        daily = await getDailyPrayerTimes(lat, lon, madhab);
        cacheDailyTimes(lat, lon, daily);
      }
      setTodayTimes(daily);

      // Monthly
      let monthly = getCachedMonthlyTimes(lat, lon, yearMonth);
      if (!monthly || monthly.length === 0) {
        monthly = await getMonthlyPrayerTimes(lat, lon, madhab);
        cacheMonthlyTimes(lat, lon, monthly);
      }
      setMonthlyTimes(monthly);

      // Schedule notifications
      const tomorrow = dayjs().add(3, 'day').format('YYYY-MM-DD');
      const upcoming = monthly.filter(pt => pt.date >= today && pt.date <= tomorrow);
      if (upcoming.length > 0) {
        hasNotificationPermission().then(granted => {
          if (granted) schedulePrayerNotifications(upcoming, notifications, i18n.language as 'tr' | 'en');
        });
      }
    } catch (e: unknown) {
      const appErr = classifyAxiosError(e);
      setError(appErr.message || t('errors.prayerTimesLoad'));
    } finally {
      setLoading(false);
    }
  }, [setTodayTimes, setMonthlyTimes, setLoading, setError, madhab, notifications, i18n.language]);

  // Load on mount or location change
  useEffect(() => {
    if (activeLocation?.latitude && activeLocation?.longitude) {
      loadTimes(activeLocation.latitude, activeLocation.longitude);
    }
  }, [activeLocation?.latitude, activeLocation?.longitude, madhab, loadTimes]);

  // Countdown timer
  useEffect(() => {
    if (!todayTimes) return;
    function tick() {
      if (!todayTimes) return;
      const next = getNextPrayer(todayTimes);
      const current = getCurrentPrayer(todayTimes);
      setNextPrayer(next);
      setCurrentPrayer(current);
      if (next) setCountdown(formatCountdown(next.remainingSeconds));
    }
    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [todayTimes]);

  // Auto-refresh at midnight
  useEffect(() => {
    const now = dayjs();
    const midnight = dayjs().add(1, 'day').startOf('day');
    const msToMidnight = midnight.diff(now, 'millisecond');
    const t = setTimeout(() => {
      if (activeLocation?.latitude && activeLocation?.longitude) {
        loadTimes(activeLocation.latitude, activeLocation.longitude);
      }
    }, msToMidnight);
    return () => clearTimeout(t);
  }, [activeLocation?.latitude, activeLocation?.longitude, loadTimes]);

  const reload = () => {
    if (activeLocation?.latitude && activeLocation?.longitude) {
      loadTimes(activeLocation.latitude, activeLocation.longitude);
    }
  };

  return { todayTimes, monthlyTimes, nextPrayer, currentPrayer, countdown, reload };
}
