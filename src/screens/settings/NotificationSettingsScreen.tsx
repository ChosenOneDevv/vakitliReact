import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, Switch, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeContext';
import { useSettingsStore } from '@/store/settingsStore';
import { usePrayerStore } from '@/store/prayerStore';
import { hasNotificationPermission, requestNotificationPermission } from '@/services/notifications/permissions';
import { schedulePrayerNotifications, cancelAllNotifications } from '@/services/notifications/scheduler';
import { NotificationSettings, PrayerNotificationConfig } from '@/types/prayer';
import dayjs from 'dayjs';

const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
type FardPrayer = typeof PRAYERS[number];

const PRAYER_ICONS: Record<FardPrayer, string> = {
  fajr: '🌙', dhuhr: '☀️', asr: '🌤', maghrib: '🌇', isha: '🌃',
};

const BEFORE_OPTIONS = [null, 5, 10, 15, 20, 30] as const;
const AZAN_STYLES = ['turkey', 'egypt', 'saudi'] as const;

export default function NotificationSettingsScreen() {
  const { colors, fontScale } = useTheme();
  const { t, i18n } = useTranslation();
  const { notifications, updateNotifications } = useSettingsStore();
  const { monthlyTimes } = usePrayerStore();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    hasNotificationPermission().then(setHasPermission);
  }, []);

  async function handleRequestPermission() {
    const granted = await requestNotificationPermission();
    setHasPermission(granted);
    if (!granted) {
      Alert.alert(
        t('common.error'),
        i18n.language === 'tr'
          ? 'Bildirim izni verilmedi. Ayarlardan izin verin.'
          : 'Notification permission denied. Please enable in Settings.',
      );
    }
  }

  async function applyAndSchedule(next: NotificationSettings) {
    updateNotifications(next);
    if (!hasPermission) return;
    const today = dayjs().format('YYYY-MM-DD');
    const nextThreeDays = monthlyTimes.filter(pt =>
      pt.date >= today && pt.date <= dayjs().add(3, 'day').format('YYYY-MM-DD'),
    );
    if (nextThreeDays.length > 0) {
      await schedulePrayerNotifications(
        nextThreeDays,
        next,
        i18n.language as 'tr' | 'en',
      );
    }
  }

  function toggleEnabled(value: boolean) {
    if (value && !hasPermission) {
      handleRequestPermission();
      return;
    }
    if (!value) cancelAllNotifications();
    applyAndSchedule({ ...notifications, enabled: value });
  }

  function updatePrayer(prayer: FardPrayer, partial: Partial<PrayerNotificationConfig>) {
    const next: NotificationSettings = {
      ...notifications,
      [prayer]: { ...notifications[prayer], ...partial },
    };
    applyAndSchedule(next);
  }

  function setAzanStyle(style: NotificationSettings['azanStyle']) {
    applyAndSchedule({ ...notifications, azanStyle: style });
  }

  function togglePersistent(value: boolean) {
    applyAndSchedule({ ...notifications, persistentCountdown: value });
  }

  const lang = i18n.language as 'tr' | 'en';

  const PRAYER_LABELS: Record<FardPrayer, string> = {
    fajr:    t('prayers.fajr'),
    dhuhr:   t('prayers.dhuhr'),
    asr:     t('prayers.asr'),
    maghrib: t('prayers.maghrib'),
    isha:    t('prayers.isha'),
  };

  const AZAN_STYLE_LABELS: Record<string, string> = {
    turkey: t('notifications.azanStyles.turkey'),
    egypt:  t('notifications.azanStyles.egypt'),
    saudi:  t('notifications.azanStyles.saudi'),
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Permission Banner */}
        {hasPermission === false && (
          <TouchableOpacity
            style={[styles.permBanner, { backgroundColor: colors.error ?? '#ef4444' }]}
            onPress={handleRequestPermission}
          >
            <Text style={[styles.permText, { fontSize: 14 * fontScale }]}>
              {lang === 'tr'
                ? '⚠️ Bildirim izni verilmemiş — izin ver'
                : '⚠️ Notification permission not granted — tap to allow'}
            </Text>
          </TouchableOpacity>
        )}

        {/* Master Toggle */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, fontSize: 16 * fontScale }]}>
            {t('settings.notifications')}
          </Text>
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.text, fontSize: 15 * fontScale }]}>
              {lang === 'tr' ? 'Bildirimleri Etkinleştir' : 'Enable Notifications'}
            </Text>
            <Switch
              value={notifications.enabled}
              onValueChange={toggleEnabled}
              trackColor={{ true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {notifications.enabled && (
          <>
            {/* Azan Style */}
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text, fontSize: 16 * fontScale }]}>
                {lang === 'tr' ? 'Ezan Stili' : 'Azan Style'}
              </Text>
              <View style={styles.chipRow}>
                {AZAN_STYLES.map(style => (
                  <TouchableOpacity
                    key={style}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: notifications.azanStyle === style ? colors.primary : colors.background,
                        borderColor: notifications.azanStyle === style ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => setAzanStyle(style)}
                  >
                    <Text style={{
                      color: notifications.azanStyle === style ? '#fff' : colors.textMuted,
                      fontSize: 13 * fontScale,
                      fontWeight: '600',
                    }}>
                      {AZAN_STYLE_LABELS[style]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Per-Prayer Settings */}
            {PRAYERS.map(prayer => {
              const config = notifications[prayer];
              return (
                <View
                  key={prayer}
                  style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  {/* Prayer Header */}
                  <View style={styles.prayerHeader}>
                    <Text style={{ fontSize: 24 }}>{PRAYER_ICONS[prayer]}</Text>
                    <Text style={[styles.prayerName, { color: colors.text, fontSize: 17 * fontScale }]}>
                      {PRAYER_LABELS[prayer]}
                    </Text>
                  </View>

                  {/* At Time */}
                  <View style={styles.row}>
                    <Text style={[styles.label, { color: colors.textMuted, fontSize: 14 * fontScale }]}>
                      {t('notifications.atPrayerTime')}
                    </Text>
                    <Switch
                      value={config.atTime}
                      onValueChange={v => updatePrayer(prayer, { atTime: v })}
                      trackColor={{ true: colors.primary }}
                      thumbColor="#fff"
                    />
                  </View>

                  {/* Sound */}
                  <View style={styles.row}>
                    <Text style={[styles.label, { color: colors.textMuted, fontSize: 14 * fontScale }]}>
                      {t('notifications.azanSound')}
                    </Text>
                    <Switch
                      value={config.azanSound}
                      onValueChange={v => updatePrayer(prayer, { azanSound: v })}
                      trackColor={{ true: colors.primary }}
                      thumbColor="#fff"
                    />
                  </View>

                  {/* Before Minutes */}
                  <Text style={[styles.subLabel, { color: colors.textMuted, fontSize: 13 * fontScale }]}>
                    {lang === 'tr' ? 'Önceden Hatırlat' : 'Remind Before'}
                  </Text>
                  <View style={styles.chipRow}>
                    {BEFORE_OPTIONS.map(opt => (
                      <TouchableOpacity
                        key={opt ?? 'off'}
                        style={[
                          styles.chip,
                          {
                            backgroundColor: config.beforeMinutes === opt
                              ? colors.primary
                              : colors.background,
                            borderColor: config.beforeMinutes === opt
                              ? colors.primary
                              : colors.border,
                          },
                        ]}
                        onPress={() => updatePrayer(prayer, { beforeMinutes: opt })}
                      >
                        <Text style={{
                          color: config.beforeMinutes === opt ? '#fff' : colors.textMuted,
                          fontSize: 12 * fontScale,
                          fontWeight: '600',
                        }}>
                          {opt === null
                            ? (lang === 'tr' ? 'Kapalı' : 'Off')
                            : `${opt}dk`}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              );
            })}

            {/* Persistent Countdown */}
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <Text style={[styles.label, { color: colors.text, fontSize: 15 * fontScale }]}>
                    {t('notifications.persistent')}
                  </Text>
                  <Text style={[styles.subLabel, { color: colors.textMuted, fontSize: 12 * fontScale }]}>
                    {lang === 'tr'
                      ? 'Bildirim çubuğunda sürekli geri sayım'
                      : 'Continuous countdown in notification bar'}
                  </Text>
                </View>
                <Switch
                  value={notifications.persistentCountdown}
                  onValueChange={togglePersistent}
                  trackColor={{ true: colors.primary }}
                  thumbColor="#fff"
                />
              </View>
            </View>
          </>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 12, paddingBottom: 40 },
  card: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 12 },
  sectionTitle: { fontWeight: '700', marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontWeight: '500', flex: 1 },
  subLabel: { marginTop: -4 },
  prayerHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  prayerName: { fontWeight: '700' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  permBanner: { borderRadius: 12, padding: 14 },
  permText: { color: '#fff', fontWeight: '600', textAlign: 'center' },
  flex: { flex: 1, marginRight: 12 },
});
