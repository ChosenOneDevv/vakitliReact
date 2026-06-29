import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import dayjs from 'dayjs';
import { useTheme } from '@/theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { usePrayerStore } from '@/store/prayerStore';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';

const COLS = ['Tarih', 'İmsak', 'Güneş', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'];

export default function ImsakiyeScreen() {
  const { colors, fontScale } = useTheme();
  const { t } = useTranslation();
  const { monthlyTimes } = usePrayerStore();
  usePrayerTimes();

  const today = dayjs().format('YYYY-MM-DD');

  const rows = useMemo(() => {
    return monthlyTimes.map(pt => {
      const d = dayjs(pt.date);
      return {
        date: pt.date,
        label: d.format('D MMM'),
        dayLabel: d.format('ddd'),
        isToday: pt.date === today,
        fajr: pt.fajr,
        sunrise: pt.sunrise,
        dhuhr: pt.dhuhr,
        asr: pt.asr,
        maghrib: pt.maghrib,
        isha: pt.isha,
      };
    });
  }, [monthlyTimes, today]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <Text style={[styles.monthTitle, { color: colors.text, fontSize: 20 * fontScale }]}>
        {dayjs().format('MMMM YYYY')} {t('imsakiye.month')}
      </Text>

      {/* Column headers */}
      <View style={[styles.headerRow, { backgroundColor: colors.primary }]}>
        {COLS.map(col => (
          <Text key={col} style={[styles.headerCell, { fontSize: 10 * fontScale }]}>
            {col}
          </Text>
        ))}
      </View>

      <ScrollView>
        {rows.length === 0 ? (
          <View style={styles.empty}>
            <Text style={{ color: colors.textMuted, fontSize: 15 }}>
              İmsakiye verisi yükleniyor...
            </Text>
          </View>
        ) : (
          rows.map(row => (
            <View
              key={row.date}
              style={[
                styles.row,
                {
                  borderBottomColor: colors.border,
                  backgroundColor: row.isToday ? colors.primary + '18' : 'transparent',
                },
              ]}
            >
              <View style={styles.dateCell}>
                <Text style={[styles.dayNum, {
                  color: row.isToday ? colors.primary : colors.text,
                  fontSize: 14 * fontScale,
                  fontWeight: row.isToday ? '800' : '600',
                }]}>
                  {row.label}
                </Text>
                <Text style={[{ color: colors.textMuted, fontSize: 10 * fontScale }]}>
                  {row.dayLabel}
                </Text>
              </View>
              {[row.fajr, row.sunrise, row.dhuhr, row.asr, row.maghrib, row.isha].map((time, i) => (
                <Text key={i} style={[styles.timeCell, {
                  color: row.isToday ? colors.primary : colors.textSecondary,
                  fontSize: 12 * fontScale,
                  fontWeight: row.isToday ? '700' : '400',
                }]}>
                  {time}
                </Text>
              ))}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  monthTitle: { fontWeight: '800', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  headerRow: { flexDirection: 'row', paddingHorizontal: 4, paddingVertical: 8 },
  headerCell: { flex: 1, color: '#fff', fontWeight: '700', textAlign: 'center' },
  empty: { padding: 48, alignItems: 'center' },
  row: { flexDirection: 'row', paddingHorizontal: 4, paddingVertical: 10, borderBottomWidth: 1, alignItems: 'center' },
  dateCell: { flex: 1, alignItems: 'center' },
  dayNum: {},
  timeCell: { flex: 1, textAlign: 'center' },
});
