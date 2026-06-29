import { useCallback, useEffect } from 'react';
import dayjs from 'dayjs';
import { KazaCount } from '@/types/prayer';
import { useAuthStore } from '@/store/authStore';
import { usePrayerStore } from '@/store/prayerStore';
import {
  getCachedPrayerLog,
  getCachedKazaCount,
  cacheKazaCount,
  getKazaAutoProcessedDate,
  setKazaAutoProcessedDate,
} from '@/services/prayer/prayerCache';
import {
  getKazaCount as getKazaFromFirestore,
  updateKazaCount,
} from '@/services/firebase/firestore';
import { emptyLog, countFardPrayed } from '@/hooks/usePrayerLog';

const FARD_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;

export function defaultKaza(): KazaCount {
  return {
    fajr:    { total: 0, paid: 0 },
    dhuhr:   { total: 0, paid: 0 },
    asr:     { total: 0, paid: 0 },
    maghrib: { total: 0, paid: 0 },
    isha:    { total: 0, paid: 0 },
    witr:    { total: 0, paid: 0 },
  };
}

export function useKazaTracking() {
  const { user } = useAuthStore();
  const { kazaCount, setKazaCount } = usePrayerStore();

  useEffect(() => {
    // Load from MMKV
    const cached = getCachedKazaCount();
    if (cached) setKazaCount(cached);

    // Sync from Firestore
    if (user) {
      getKazaFromFirestore(user.uid).then(k => {
        if (k) { setKazaCount(k); cacheKazaCount(k); }
      }).catch(() => {});
    }

    // Auto-kaza: process missed farz prayers since last check
    processAutoKaza(user?.uid ?? null, kaza => {
      setKazaCount(kaza);
      cacheKazaCount(kaza);
      if (user) updateKazaCount(user.uid, kaza).catch(() => {});
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function sync(next: KazaCount) {
    setKazaCount(next);
    cacheKazaCount(next);
    if (user) updateKazaCount(user.uid, next).catch(() => {});
  }

  const addManual = useCallback((prayer: keyof KazaCount, count = 1) => {
    const base = kazaCount ?? defaultKaza();
    const entry = base[prayer];
    sync({ ...base, [prayer]: { ...entry, total: entry.total + count } });
  }, [kazaCount]); // eslint-disable-line react-hooks/exhaustive-deps

  const addBulk = useCallback((increments: Partial<Record<keyof KazaCount, number>>) => {
    let base = kazaCount ?? defaultKaza();
    for (const [prayer, count] of Object.entries(increments) as [keyof KazaCount, number][]) {
      if (!count || count <= 0) continue;
      base = { ...base, [prayer]: { ...base[prayer], total: base[prayer].total + count } };
    }
    sync(base);
  }, [kazaCount]); // eslint-disable-line react-hooks/exhaustive-deps

  const markPaid = useCallback((prayer: keyof KazaCount, count = 1) => {
    const base = kazaCount ?? defaultKaza();
    const entry = base[prayer];
    const remaining = entry.total - entry.paid;
    if (remaining <= 0) return;
    const newPaid = Math.min(entry.paid + count, entry.total);
    sync({ ...base, [prayer]: { ...entry, paid: newPaid } });
  }, [kazaCount]); // eslint-disable-line react-hooks/exhaustive-deps

  return { kaza: kazaCount ?? defaultKaza(), addManual, addBulk, markPaid };
}

function processAutoKaza(
  _uid: string | null,
  onUpdate: (kaza: KazaCount) => void,
) {
  const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD');
  const lastProcessed = getKazaAutoProcessedDate();
  if (lastProcessed && lastProcessed >= yesterday) return;

  const current = getCachedKazaCount() ?? defaultKaza();
  const startDate = lastProcessed
    ? dayjs(lastProcessed).add(1, 'day')
    : dayjs().subtract(7, 'day'); // max 7 days back on first run

  let updated = { ...current };
  let hasChanges = false;

  let d = startDate;
  while (!d.isAfter(dayjs(yesterday))) {
    const dateStr = d.format('YYYY-MM-DD');
    const log = getCachedPrayerLog(dateStr);
    if (log) {
      FARD_KEYS.forEach(prayer => {
        const prayed = (log[prayer] as any).fard === true;
        if (!prayed) {
          updated = {
            ...updated,
            [prayer]: { ...updated[prayer], total: updated[prayer].total + 1 },
          };
          hasChanges = true;
        }
      });
      // witr from isha
      if (log.isha.witr === false) {
        updated = {
          ...updated,
          witr: { ...updated.witr, total: updated.witr.total + 1 },
        };
        hasChanges = true;
      }
    }
    d = d.add(1, 'day');
  }

  setKazaAutoProcessedDate(yesterday);
  if (hasChanges) onUpdate(updated);
}
