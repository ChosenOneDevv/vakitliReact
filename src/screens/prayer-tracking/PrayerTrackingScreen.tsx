import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import dayjs from 'dayjs';
import 'dayjs/locale/tr';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeContext';
import { usePrayerLog, countFardPrayed, emptyLog } from '@/hooks/usePrayerLog';
import { PrayerLog } from '@/types/prayer';

type FardKey = keyof Omit<PrayerLog, 'date'>;

const PRAYER_CONFIG: Array<{
  key: FardKey;
  icon: string;
  labelTr: string;
  labelEn: string;
  extras: string[];
}> = [
  { key: 'fajr',    icon: '🌙', labelTr: 'İmsak',  labelEn: 'Fajr',    extras: ['sunnah'] },
  { key: 'dhuhr',   icon: '☀️', labelTr: 'Öğle',   labelEn: 'Dhuhr',   extras: ['sunnah'] },
  { key: 'asr',     icon: '🌤', labelTr: 'İkindi', labelEn: 'Asr',     extras: [] },
  { key: 'maghrib', icon: '🌇', labelTr: 'Akşam',  labelEn: 'Maghrib', extras: ['sunnah'] },
  { key: 'isha',    icon: '🌃', labelTr: 'Yatsı',  labelEn: 'Isha',    extras: ['witr'] },
];

const FIELD_LABELS: Record<string, { tr: string; en: string }> = {
  fard:   { tr: 'Farz', en: 'Fard' },
  sunnah: { tr: 'Sünnet', en: 'Sunnah' },
  witr:   { tr: 'Vitir', en: 'Witr' },
};

function dotColor(log: PrayerLog, primary: string, border: string): string {
  const count = countFardPrayed(log);
  if (count === 5) return primary;
  if (count >= 3) return '#f59e0b';
  if (count >= 1) return '#ef4444';
  return border;
}

export default function PrayerTrackingScreen() {
  const { colors, fontScale } = useTheme();
  const { t, i18n } = useTranslation();
  const { log, toggle, weekLogs, streak } = usePrayerLog();
  const lang = i18n.language as 'tr' | 'en';
  const today = dayjs().format('YYYY-MM-DD');
  const dateLabel = dayjs().locale(lang).format('DD MMMM YYYY, dddd');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.dateText, { color: colors.textMuted, fontSize: 13 * fontScale }]}>
              {dateLabel}
            </Text>
            <Text style={[styles.title, { color: colors.text, fontSize: 22 * fontScale }]}>
              {t('tracking.title')}
            </Text>
          </View>
          {streak > 0 && (
            <View style={[styles.streakBadge, { backgroundColor: colors.primary + '20' }]}>
              <Text style={{ fontSize: 20 }}>🔥</Text>
              <Text style={[styles.streakNum, { color: colors.primary, fontSize: 18 * fontScale }]}>
                {streak}
              </Text>
            </View>
          )}
        </View>

        {/* Prayer Cards */}
        {PRAYER_CONFIG.map(prayer => {
          const entry = log[prayer.key] as Record<string, boolean>;
          const fardDone = entry.fard;
          return (
            <View
              key={prayer.key}
              style={[
                styles.card,
                {
                  backgroundColor: fardDone ? colors.primary + '12' : colors.surface,
                  borderColor: fardDone ? colors.primary : colors.border,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={{ fontSize: 26 }}>{prayer.icon}</Text>
                <Text style={[styles.prayerName, { color: colors.text, fontSize: 17 * fontScale }]}>
                  {lang === 'tr' ? prayer.labelTr : prayer.labelEn}
                </Text>
              </View>

              <View style={styles.toggleRow}>
                {/* Fard toggle */}
                <TouchableOpacity
                  style={[
                    styles.toggleBtn,
                    {
                      backgroundColor: entry.fard ? colors.primary : colors.background,
                      borderColor: entry.fard ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => toggle(prayer.key, 'fard')}
                >
                  <Text style={[
                    styles.toggleLabel,
                    { color: entry.fard ? '#fff' : colors.textMuted, fontSize: 13 * fontScale },
                  ]}>
                    {entry.fard ? '✓ ' : ''}{FIELD_LABELS.fard[lang]}
                  </Text>
                </TouchableOpacity>

                {/* Extra toggles (sunnah / witr) */}
                {prayer.extras.map(field => (
                  <TouchableOpacity
                    key={field}
                    style={[
                      styles.toggleBtn,
                      {
                        backgroundColor: entry[field] ? colors.primary + 'aa' : colors.background,
                        borderColor: entry[field] ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => toggle(prayer.key, field)}
                  >
                    <Text style={[
                      styles.toggleLabel,
                      { color: entry[field] ? '#fff' : colors.textMuted, fontSize: 13 * fontScale },
                    ]}>
                      {entry[field] ? '✓ ' : ''}{FIELD_LABELS[field][lang]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        })}

        {/* 7-Day History */}
        <View style={[styles.weekCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.weekTitle, { color: colors.textMuted, fontSize: 13 * fontScale }]}>
            {lang === 'tr' ? 'Son 7 Gün' : 'Last 7 Days'}
          </Text>
          <View style={styles.weekRow}>
            {weekLogs.map((wLog, i) => {
              const dayLabel = dayjs(wLog.date).locale(lang).format('dd');
              const isToday = wLog.date === today;
              const color = dotColor(wLog, colors.primary, colors.border);
              return (
                <View key={i} style={styles.dayCol}>
                  <Text style={[styles.dayLabel, { color: colors.textMuted, fontSize: 11 * fontScale }]}>
                    {dayLabel}
                  </Text>
                  <View style={[styles.dot, { backgroundColor: color, borderColor: isToday ? colors.primary : 'transparent' }]} />
                  <Text style={[styles.dotCount, { color: colors.textMuted, fontSize: 10 * fontScale }]}>
                    {countFardPrayed(wLog)}/5
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  dateText: { fontWeight: '500', marginBottom: 2 },
  title: { fontWeight: '900', letterSpacing: -0.5 },
  streakBadge: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, gap: 4 },
  streakNum: { fontWeight: '900' },
  card: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  prayerName: { fontWeight: '700', flex: 1 },
  toggleRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  toggleBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  toggleLabel: { fontWeight: '600' },
  weekCard: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 10 },
  weekTitle: { fontWeight: '600' },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { alignItems: 'center', gap: 4 },
  dayLabel: { fontWeight: '500' },
  dot: { width: 28, height: 28, borderRadius: 14, borderWidth: 2 },
  dotCount: { fontWeight: '600' },
});
