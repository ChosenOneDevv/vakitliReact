import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeContext';
import { useKazaTracking } from '@/hooks/useKazaTracking';
import { KazaCount } from '@/types/prayer';
import type { MoreStackParamList } from '@/navigation/MoreStackNavigator';

type KazaKey = keyof KazaCount;

const KAZA_PRAYERS: Array<{ key: KazaKey; icon: string; labelTr: string; labelEn: string }> = [
  { key: 'fajr',    icon: '🌙', labelTr: 'İmsak',  labelEn: 'Fajr'    },
  { key: 'dhuhr',   icon: '☀️', labelTr: 'Öğle',   labelEn: 'Dhuhr'   },
  { key: 'asr',     icon: '🌤', labelTr: 'İkindi', labelEn: 'Asr'     },
  { key: 'maghrib', icon: '🌇', labelTr: 'Akşam',  labelEn: 'Maghrib' },
  { key: 'isha',    icon: '🌃', labelTr: 'Yatsı',  labelEn: 'Isha'    },
  { key: 'witr',    icon: '🤲', labelTr: 'Vitir',  labelEn: 'Witr'    },
];

export default function KazaTrackingScreen() {
  const { colors, fontScale } = useTheme();
  const { t, i18n } = useTranslation();
  const { kaza, addManual, markPaid } = useKazaTracking();
  const navigation = useNavigation<NativeStackNavigationProp<MoreStackParamList>>();
  const lang = i18n.language as 'tr' | 'en';

  const totalRemaining = KAZA_PRAYERS.reduce((sum, p) => {
    const entry = kaza[p.key];
    return sum + Math.max(0, entry.total - entry.paid);
  }, 0);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: colors.text, fontSize: 22 * fontScale }]}>
              {t('tracking.kazaTitle')}
            </Text>
            {totalRemaining > 0 && (
              <Text style={[styles.totalBadge, { color: colors.primary, fontSize: 14 * fontScale }]}>
                {totalRemaining} {t('tracking.kazaRemaining')}
              </Text>
            )}
          </View>
          <TouchableOpacity
            style={[styles.calcBtn, { backgroundColor: colors.primary + '18', borderColor: colors.primary }]}
            onPress={() => navigation.navigate('KazaCalculator')}
          >
            <Text style={[{ color: colors.primary, fontSize: 13 * fontScale, fontWeight: '700' }]}>
              {lang === 'tr' ? '🧮 Hesapla' : '🧮 Calculate'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Prayer Kaza Cards */}
        {KAZA_PRAYERS.map(prayer => {
          const entry = kaza[prayer.key];
          const remaining = Math.max(0, entry.total - entry.paid);
          const progress = entry.total > 0 ? entry.paid / entry.total : 0;
          const done = remaining === 0 && entry.total > 0;

          return (
            <View
              key={prayer.key}
              style={[
                styles.card,
                {
                  backgroundColor: done ? colors.primary + '10' : colors.surface,
                  borderColor: done ? colors.primary : colors.border,
                },
              ]}
            >
              {/* Prayer Info */}
              <View style={styles.row}>
                <Text style={{ fontSize: 24 }}>{prayer.icon}</Text>
                <View style={styles.flex}>
                  <Text style={[styles.prayerName, { color: colors.text, fontSize: 16 * fontScale }]}>
                    {lang === 'tr' ? prayer.labelTr : prayer.labelEn}
                  </Text>
                  <Text style={[styles.stats, { color: colors.textMuted, fontSize: 12 * fontScale }]}>
                    {entry.paid}/{entry.total} {t('tracking.kazaPaid')}
                    {remaining > 0 ? ` · ${remaining} kalan` : done ? ' · ✓ Tamamlandı' : ''}
                  </Text>
                </View>
                {/* + Manual add */}
                <TouchableOpacity
                  style={[styles.iconBtn, { borderColor: colors.border }]}
                  onPress={() => addManual(prayer.key)}
                >
                  <Text style={[{ color: colors.textMuted, fontSize: 18 }]}>+</Text>
                </TouchableOpacity>
              </View>

              {/* Progress Bar */}
              {entry.total > 0 && (
                <View style={[styles.progressBg, { backgroundColor: colors.background }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor: done ? colors.primary : colors.primary + 'cc',
                        width: `${Math.round(progress * 100)}%` as any,
                      },
                    ]}
                  />
                </View>
              )}

              {/* Mark as Paid */}
              {remaining > 0 && (
                <TouchableOpacity
                  style={[styles.paidBtn, { backgroundColor: colors.primary }]}
                  onPress={() => markPaid(prayer.key)}
                >
                  <Text style={[styles.paidBtnText, { fontSize: 14 * fontScale }]}>
                    ✓ {lang === 'tr' ? 'Kaza Kıldım' : 'Prayed Makeup'}
                  </Text>
                </TouchableOpacity>
              )}

              {/* All done */}
              {done && (
                <Text style={[styles.doneText, { color: colors.primary, fontSize: 13 * fontScale }]}>
                  🎉 {lang === 'tr' ? 'Tüm kazalar ödendi!' : 'All makeups prayed!'}
                </Text>
              )}
            </View>
          );
        })}

        {/* Empty state */}
        {totalRemaining === 0 && !KAZA_PRAYERS.some(p => kaza[p.key].total > 0) && (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={{ fontSize: 48, textAlign: 'center' }}>🤲</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted, fontSize: 14 * fontScale }]}>
              {lang === 'tr'
                ? 'Kaza namazı bulunmuyor. Namazlarını düzenli kıldığında kaza oluşmaz.'
                : 'No makeup prayers. Regular prayer tracking prevents kaza.'}
            </Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  calcBtn: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8 },
  title: { fontWeight: '900', letterSpacing: -0.5 },
  totalBadge: { fontWeight: '600' },
  card: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1 },
  prayerName: { fontWeight: '700' },
  stats: { marginTop: 2 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  progressBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 3 },
  paidBtn: { borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  paidBtnText: { color: '#fff', fontWeight: '700' },
  doneText: { textAlign: 'center', fontWeight: '600' },
  emptyCard: { borderRadius: 16, padding: 24, borderWidth: 1, gap: 12, alignItems: 'center' },
  emptyText: { textAlign: 'center', lineHeight: 20 },
});
