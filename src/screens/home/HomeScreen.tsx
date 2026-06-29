import React from 'react';
import { ScrollView, Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import 'dayjs/locale/tr';
import { useTheme } from '@/theme/ThemeContext';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';
import { usePrayerStore } from '@/store/prayerStore';
import { getDailyHadith, getDailyAyah } from '@/services/content/contentService';
import type { MoreStackParamList } from '@/navigation/MoreStackNavigator';

const PRAYER_ICONS: Record<string, string> = {
  fajr: '🌙', sunrise: '🌅', dhuhr: '☀️', asr: '🌤', maghrib: '🌇', isha: '🌃',
};

export default function HomeScreen() {
  const { colors, fontScale } = useTheme();
  const { t, i18n } = useTranslation();
  const { location, todayTimes } = usePrayerStore();
  const { nextPrayer, countdown } = usePrayerTimes();
  const navigation = useNavigation<NativeStackNavigationProp<MoreStackParamList>>();
  const lang = i18n.language as 'tr' | 'en';
  const hadith = getDailyHadith();
  const ayah = getDailyAyah();

  const greeting = (() => {
    const h = dayjs().hour();
    if (h < 12) return 'Hayırlı Sabahlar';
    if (h < 17) return 'Hayırlı Öğleler';
    if (h < 20) return 'Hayırlı Akşamlar';
    return 'Hayırlı Geceler';
  })();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Greeting */}
        <View style={styles.greetingRow}>
          <View>
            <Text style={[styles.greeting, { color: colors.textMuted, fontSize: 14 * fontScale }]}>
              {greeting}
            </Text>
            <Text style={[styles.cityLabel, { color: colors.text, fontSize: 22 * fontScale }]}>
              {location?.city ?? t('app.name')}
            </Text>
          </View>
          <Text style={{ fontSize: 36 }}>☽</Text>
        </View>

        {/* Next Prayer Card */}
        {nextPrayer && todayTimes ? (
          <View style={[styles.nextCard, { backgroundColor: colors.primary }]}>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 * fontScale, fontWeight: '600' }}>
              {t('home.nextPrayer')}
            </Text>
            <View style={styles.nextRow}>
              <Text style={{ fontSize: 28 }}>
                {PRAYER_ICONS[nextPrayer.name] ?? '🕌'}
              </Text>
              <View>
                <Text style={{ color: '#fff', fontSize: 24 * fontScale, fontWeight: '900' }}>
                  {t(`prayers.${nextPrayer.name}`)}
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 15 * fontScale }}>
                  {todayTimes[nextPrayer.name]}
                </Text>
              </View>
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Text style={{ color: '#fff', fontSize: 28 * fontScale, fontWeight: '900', letterSpacing: 1 }}>
                  {countdown}
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 * fontScale }}>
                  {t('home.remaining')}
                </Text>
              </View>
            </View>
          </View>
        ) : !location ? (
          <View style={[styles.setupCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={{ fontSize: 36, textAlign: 'center' }}>📍</Text>
            <Text style={[{ color: colors.textSecondary, fontSize: 15 * fontScale, textAlign: 'center' }]}>
              Namaz vakitlerini görmek için {'\n'}
              <Text style={{ color: colors.primary, fontWeight: '700' }}>Vakitler</Text> sekmesinden şehrinizi seçin
            </Text>
          </View>
        ) : null}

        {/* Today's Prayer Times Mini Grid */}
        {todayTimes && (
          <View style={[styles.miniGrid, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const).map(key => (
              <View key={key} style={styles.miniCell}>
                <Text style={{ fontSize: 18 }}>{PRAYER_ICONS[key]}</Text>
                <Text style={[styles.miniName, { color: colors.textMuted, fontSize: 11 * fontScale }]}>
                  {t(`prayers.${key}`)}
                </Text>
                <Text style={[styles.miniTime, {
                  color: nextPrayer?.name === key ? colors.primary : colors.text,
                  fontWeight: nextPrayer?.name === key ? '800' : '600',
                  fontSize: 14 * fontScale,
                }]}>
                  {todayTimes[key]}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Daily Hadith card */}
        <TouchableOpacity
          style={[styles.contentCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => navigation.navigate('Content', { tab: 'hadith' })}
          activeOpacity={0.8}
        >
          <View style={styles.contentCardHeader}>
            <Text style={{ fontSize: 16 }}>📜</Text>
            <Text style={[styles.cardTitle, { color: colors.primary, fontSize: 11 * fontScale }]}>
              {t('home.dailyHadith').toUpperCase()}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: 16 }}>›</Text>
          </View>
          <Text
            style={[{ color: colors.text, fontSize: 13 * fontScale, lineHeight: 20 }]}
            numberOfLines={3}
          >
            {lang === 'tr' ? hadith.tr : hadith.en}
          </Text>
          <Text style={[styles.sourceText, { color: colors.textMuted, fontSize: 11 * fontScale }]}>
            — {hadith.source}
          </Text>
        </TouchableOpacity>

        {/* Daily Ayah card */}
        <TouchableOpacity
          style={[styles.contentCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => navigation.navigate('Content', { tab: 'ayah' })}
          activeOpacity={0.8}
        >
          <View style={styles.contentCardHeader}>
            <Text style={{ fontSize: 16 }}>📖</Text>
            <Text style={[styles.cardTitle, { color: colors.primary, fontSize: 11 * fontScale }]}>
              {t('home.dailyAyah').toUpperCase()}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: 16 }}>›</Text>
          </View>
          <Text
            style={[{ color: colors.text, fontSize: 15 * fontScale, textAlign: 'right', lineHeight: 28 }]}
            numberOfLines={2}
          >
            {ayah.ar}
          </Text>
          <Text style={[styles.sourceText, { color: colors.textMuted, fontSize: 11 * fontScale }]}>
            {lang === 'tr' ? ayah.surahTr : ayah.surahEn} {ayah.verse}
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 14, paddingBottom: 32 },
  greetingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: {},
  cityLabel: { fontWeight: '800' },
  nextCard: { borderRadius: 18, padding: 18, gap: 10 },
  nextRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  setupCard: { borderRadius: 16, padding: 20, alignItems: 'center', gap: 10, borderWidth: 1 },
  miniGrid: {
    flexDirection: 'row', borderRadius: 16, borderWidth: 1,
    paddingVertical: 14, paddingHorizontal: 4,
  },
  miniCell: { flex: 1, alignItems: 'center', gap: 4 },
  miniName: {},
  miniTime: {},
  contentCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 8 },
  contentCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { flex: 1, fontWeight: '700', letterSpacing: 0.8 },
  sourceText: { fontStyle: 'italic' },
});
