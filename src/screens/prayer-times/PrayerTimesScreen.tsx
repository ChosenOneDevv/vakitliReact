import React from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import 'dayjs/locale/tr';
import { useTheme } from '@/theme/ThemeContext';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';
import { usePrayerStore } from '@/store/prayerStore';
import { PrayerTimesStackParamList } from '@/navigation/PrayerTimesNavigator';
import { PrayerName } from '@/types/prayer';

type Nav = NativeStackNavigationProp<PrayerTimesStackParamList>;

const PRAYER_DISPLAY: Array<{ key: PrayerName; emoji: string; i18nKey: string }> = [
  { key: 'fajr', emoji: '🌙', i18nKey: 'prayers.fajr' },
  { key: 'sunrise', emoji: '🌅', i18nKey: 'prayers.sunrise' },
  { key: 'dhuhr', emoji: '☀️', i18nKey: 'prayers.dhuhr' },
  { key: 'asr', emoji: '🌤', i18nKey: 'prayers.asr' },
  { key: 'maghrib', emoji: '🌇', i18nKey: 'prayers.maghrib' },
  { key: 'isha', emoji: '🌃', i18nKey: 'prayers.isha' },
];

export default function PrayerTimesScreen() {
  const { colors, fontScale } = useTheme();
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<Nav>();
  const { location, isLoading, error } = usePrayerStore();
  const { todayTimes, nextPrayer, currentPrayer, countdown, reload } = usePrayerTimes();

  const dateLabel = dayjs().locale(i18n.language).format('DD MMMM YYYY, dddd');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={reload} tintColor={colors.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.dateText, { color: colors.textMuted, fontSize: 13 * fontScale }]}>
              {dateLabel}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('CitySelect')} style={styles.cityRow}>
              <Text style={[styles.cityText, { color: colors.text, fontSize: 20 * fontScale }]}>
                {location?.district ?? location?.city ?? 'Şehir Seçin'}
              </Text>
              <Text style={{ color: colors.primary, marginLeft: 4, fontSize: 14 }}> ✏️</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[styles.imsakiyeBtn, { backgroundColor: colors.primary + '22', borderColor: colors.primary }]}
            onPress={() => navigation.navigate('Imsakiye')}
          >
            <Text style={[{ color: colors.primary, fontSize: 12 * fontScale, fontWeight: '700' }]}>
              {t('imsakiye.title')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Countdown Card */}
        {nextPrayer && todayTimes && (
          <View style={[styles.countdownCard, { backgroundColor: colors.primary }]}>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 * fontScale, fontWeight: '600' }}>
              {t('home.nextPrayer')}
            </Text>
            <Text style={{ color: '#fff', fontSize: 28 * fontScale, fontWeight: '900' }}>
              {t(`prayers.${nextPrayer.name}`)}
            </Text>
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 18 * fontScale, fontWeight: '600' }}>
              {todayTimes[nextPrayer.name]}
            </Text>
            <Text style={{ color: '#fff', fontSize: 40 * fontScale, fontWeight: '900', marginTop: 8, letterSpacing: 2 }}>
              {countdown}
            </Text>
            <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 * fontScale }}>
              {t('home.remaining')}
            </Text>
          </View>
        )}

        {/* No location selected */}
        {!location && (
          <TouchableOpacity
            style={[styles.setupCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => navigation.navigate('CitySelect')}
          >
            <Text style={{ fontSize: 48, textAlign: 'center' }}>📍</Text>
            <Text style={[{ color: colors.text, fontSize: 16 * fontScale, fontWeight: '600', textAlign: 'center' }]}>
              Namaz vakitlerini görmek için şehrinizi seçin
            </Text>
            <Text style={[{ color: colors.primary, fontSize: 15 * fontScale, fontWeight: '700' }]}>
              Şehir Seç →
            </Text>
          </TouchableOpacity>
        )}

        {/* Error */}
        {error && !todayTimes && (
          <View style={[styles.errorCard, { backgroundColor: colors.error + '15', borderColor: colors.error }]}>
            <Text style={{ color: colors.error }}>{error}</Text>
            <TouchableOpacity onPress={reload}>
              <Text style={{ color: colors.primary, fontWeight: '700', marginTop: 8 }}>{t('common.retry')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Prayer List */}
        {todayTimes && (
          <View style={[styles.prayerList, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {PRAYER_DISPLAY.map((p, index) => {
              const isNext = nextPrayer?.name === p.key;
              const isCurrent = currentPrayer === p.key;
              return (
                <View
                  key={p.key}
                  style={[
                    styles.prayerRow,
                    {
                      borderBottomColor: colors.border,
                      borderBottomWidth: index < PRAYER_DISPLAY.length - 1 ? 1 : 0,
                      backgroundColor: isNext
                        ? colors.primary + '18'
                        : isCurrent
                        ? colors.primary + '08'
                        : 'transparent',
                    },
                  ]}
                >
                  <Text style={{ fontSize: 22, width: 32 }}>{p.emoji}</Text>
                  <Text style={[styles.prayerName, {
                    color: isNext ? colors.primary : colors.text,
                    fontSize: 16 * fontScale,
                    fontWeight: isNext ? '700' : '500',
                  }]}>
                    {t(p.i18nKey)}
                  </Text>
                  {isNext && (
                    <View style={[styles.nextBadge, { backgroundColor: colors.primary }]}>
                      <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>SONRAKI</Text>
                    </View>
                  )}
                  <Text style={[styles.prayerTime, {
                    color: isNext ? colors.primary : colors.textSecondary,
                    fontSize: 18 * fontScale,
                    fontWeight: isNext ? '800' : '600',
                  }]}>
                    {todayTimes[p.key]}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 16, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  dateText: { marginBottom: 2 },
  cityRow: { flexDirection: 'row', alignItems: 'center' },
  cityText: { fontWeight: '800' },
  imsakiyeBtn: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1 },
  countdownCard: { borderRadius: 20, padding: 24, alignItems: 'center', gap: 4 },
  setupCard: { borderRadius: 16, padding: 24, alignItems: 'center', gap: 12, borderWidth: 1 },
  errorCard: { borderRadius: 12, padding: 16, borderWidth: 1, alignItems: 'center' },
  prayerList: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  prayerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 10 },
  prayerName: { flex: 1 },
  nextBadge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  prayerTime: {},
});
