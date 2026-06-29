import * as Notifications from 'expo-notifications';
import dayjs from 'dayjs';
import { PrayerTimes, NotificationSettings } from '@/types/prayer';

const FARD_PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
type FardPrayer = typeof FARD_PRAYERS[number];

// iOS allows max 64 scheduled notifications. Stay under with headroom.
const MAX_SCHEDULED = 60;

const LABELS: Record<FardPrayer, { tr: string; en: string }> = {
  fajr:    { tr: 'İmsak',  en: 'Fajr'    },
  dhuhr:   { tr: 'Öğle',   en: 'Dhuhr'   },
  asr:     { tr: 'İkindi', en: 'Asr'     },
  maghrib: { tr: 'Akşam',  en: 'Maghrib' },
  isha:    { tr: 'Yatsı',  en: 'Isha'    },
};

const SOUND_FILES: Record<NotificationSettings['azanStyle'], string> = {
  turkey: 'azan_turkey.wav',
  egypt:  'azan_egypt.wav',
  saudi:  'azan_saudi.wav',
};

interface ScheduledNotification {
  content: Notifications.NotificationContentInput;
  trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE; date: Date };
  priority: number; // lower = more important, scheduled first
}

export async function schedulePrayerNotifications(
  prayerTimesList: PrayerTimes[],
  settings: NotificationSettings,
  language: 'tr' | 'en',
): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!settings.enabled) return;

  const now = dayjs();
  const pending: ScheduledNotification[] = [];

  for (const prayerTimes of prayerTimesList) {
    for (const prayer of FARD_PRAYERS) {
      const config = settings[prayer];
      const [h, m] = prayerTimes[prayer].split(':').map(Number);
      const prayerDate = dayjs(prayerTimes.date).hour(h).minute(m).second(0);

      if (prayerDate.isBefore(now)) continue;

      const label = LABELS[prayer][language];
      const atTimeSound = config.azanSound ? SOUND_FILES[settings.azanStyle] : 'default';
      const daysAhead = prayerDate.diff(now, 'day');

      if (config.atTime) {
        pending.push({
          content: {
            title: label,
            body: language === 'tr' ? `${label} vakti girdi` : `It's time for ${label}`,
            sound: atTimeSound,
            data: { prayer, type: 'atTime' },
          },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: prayerDate.toDate() },
          priority: daysAhead * 10,
        });
      }

      if (config.beforeMinutes) {
        const beforeDate = prayerDate.subtract(config.beforeMinutes, 'minute');
        if (beforeDate.isAfter(now)) {
          pending.push({
            content: {
              title: label,
              body: language === 'tr'
                ? `${label} vakti ${config.beforeMinutes} dakika sonra`
                : `${label} in ${config.beforeMinutes} minutes`,
              sound: 'default',
              data: { prayer, type: 'before' },
            },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: beforeDate.toDate() },
            priority: daysAhead * 10 + 1,
          });
        }
      }

      // Persistent countdown: T-60, T-30, T-15 for today only
      if (settings.persistentCountdown && prayerTimes.date === now.format('YYYY-MM-DD')) {
        for (const minutesBefore of [60, 30, 15]) {
          const countdownDate = prayerDate.subtract(minutesBefore, 'minute');
          if (!countdownDate.isAfter(now)) continue;
          pending.push({
            content: {
              title: language === 'tr' ? '⏳ Namaz Vakti' : '⏳ Prayer Time',
              body: language === 'tr'
                ? `${label} vakti ${minutesBefore} dakika sonra`
                : `${label} in ${minutesBefore} minutes`,
              sound: undefined,
              data: { prayer, type: 'countdown', minutesBefore },
            },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: countdownDate.toDate() },
            priority: daysAhead * 10 + 2,
          });
        }
      }
    }
  }

  // Sort by priority (nearest first), cap at MAX_SCHEDULED
  pending.sort((a, b) => a.priority - b.priority);
  const toSchedule = pending.slice(0, MAX_SCHEDULED);

  for (const n of toSchedule) {
    await Notifications.scheduleNotificationAsync({ content: n.content, trigger: n.trigger });
  }
}

export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
