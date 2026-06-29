import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeContext';
import { useDailyContent } from '@/hooks/useDailyContent';
import type { MoreStackParamList } from '@/navigation/MoreStackNavigator';

type Tab = 'hadith' | 'ayah' | 'dua';

export default function ContentScreen() {
  const { colors, fontScale } = useTheme();
  const { i18n } = useTranslation();
  const route = useRoute<RouteProp<MoreStackParamList, 'Content'>>();
  const lang = i18n.language as 'tr' | 'en';
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'hadith');

  const {
    hadith, ayah, dua,
    favHadith, favAyah, favDua,
    toggleHadithFav, toggleAyahFav, toggleDuaFav,
    shareHadith, shareAyah, shareDua,
  } = useDailyContent();

  const TABS: Array<{ key: Tab; labelTr: string; labelEn: string; icon: string }> = [
    { key: 'hadith', labelTr: 'Hadis', labelEn: 'Hadith', icon: '📜' },
    { key: 'ayah',   labelTr: 'Ayet',  labelEn: 'Verse',  icon: '📖' },
    { key: 'dua',    labelTr: 'Dua',   labelEn: 'Dua',    icon: '🤲' },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>

      {/* Tab bar */}
      <View style={[styles.tabBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {TABS.map(t => {
          const active = tab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              style={[styles.tabBtn, active && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
              onPress={() => setTab(t.key)}
            >
              <Text style={{ fontSize: 16 }}>{t.icon}</Text>
              <Text style={[
                styles.tabLabel,
                { color: active ? colors.primary : colors.textMuted, fontSize: 14 * fontScale },
              ]}>
                {lang === 'tr' ? t.labelTr : t.labelEn}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>

        {tab === 'hadith' && (
          <ContentCard
            colors={colors}
            fontScale={fontScale}
            badge={lang === 'tr' ? 'GÜNÜN HADİSİ' : "TODAY'S HADITH"}
            badgeIcon="📜"
            arabic={undefined}
            mainText={lang === 'tr' ? hadith.tr : hadith.en}
            sourceText={hadith.source}
            isFav={favHadith}
            onFav={toggleHadithFav}
            onShare={() => shareHadith(lang)}
          />
        )}

        {tab === 'ayah' && (
          <ContentCard
            colors={colors}
            fontScale={fontScale}
            badge={lang === 'tr' ? 'GÜNÜN AYETİ' : "TODAY'S VERSE"}
            badgeIcon="📖"
            arabic={ayah.ar}
            surah={lang === 'tr' ? `${ayah.surahTr} ${ayah.verse}` : `${ayah.surahEn} ${ayah.verse}`}
            mainText={lang === 'tr' ? ayah.tr : ayah.en}
            sourceText={undefined}
            isFav={favAyah}
            onFav={toggleAyahFav}
            onShare={() => shareAyah(lang)}
          />
        )}

        {tab === 'dua' && (
          <ContentCard
            colors={colors}
            fontScale={fontScale}
            badge={lang === 'tr' ? 'GÜNÜN DUASI' : "TODAY'S DUA"}
            badgeIcon="🤲"
            arabic={dua.ar}
            surah={lang === 'tr' ? dua.titleTr : dua.titleEn}
            mainText={lang === 'tr' ? dua.tr : dua.en}
            sourceText={dua.source}
            isFav={favDua}
            onFav={toggleDuaFav}
            onShare={() => shareDua(lang)}
          />
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

interface CardProps {
  colors: any;
  fontScale: number;
  badge: string;
  badgeIcon: string;
  arabic?: string;
  surah?: string;
  mainText: string;
  sourceText?: string;
  isFav: boolean;
  onFav: () => void;
  onShare: () => void;
}

function ContentCard({
  colors, fontScale, badge, badgeIcon,
  arabic, surah, mainText, sourceText,
  isFav, onFav, onShare,
}: CardProps) {
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>

      {/* Badge */}
      <View style={styles.badgeRow}>
        <Text style={{ fontSize: 18 }}>{badgeIcon}</Text>
        <Text style={[styles.badge, { color: colors.primary, fontSize: 11 * fontScale }]}>{badge}</Text>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionBtn} onPress={onFav}>
            <Text style={{ fontSize: 22 }}>{isFav ? '❤️' : '🤍'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={onShare}>
            <Text style={{ fontSize: 20 }}>📤</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Surah/title label */}
      {surah && (
        <Text style={[styles.surah, { color: colors.primary, fontSize: 13 * fontScale }]}>
          {surah}
        </Text>
      )}

      {/* Arabic text */}
      {arabic && (
        <View style={[styles.arabicBox, { backgroundColor: colors.primary + '10', borderColor: colors.primary + '30' }]}>
          <Text style={[styles.arabicText, { color: colors.text, fontSize: 20 * fontScale }]}>
            {arabic}
          </Text>
        </View>
      )}

      {/* Main translation */}
      <Text style={[styles.mainText, { color: colors.text, fontSize: 15 * fontScale }]}>
        {mainText}
      </Text>

      {/* Source */}
      {sourceText && (
        <Text style={[styles.source, { color: colors.textMuted, fontSize: 12 * fontScale }]}>
          — {sourceText}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  tabBar: { flexDirection: 'row', borderBottomWidth: 1 },
  tabBtn: { flex: 1, alignItems: 'center', paddingVertical: 12, gap: 3 },
  tabLabel: { fontWeight: '700' },
  scroll: { padding: 16, paddingBottom: 40 },
  card: { borderRadius: 18, borderWidth: 1, padding: 18, gap: 14 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { flex: 1, fontWeight: '800', letterSpacing: 0.8 },
  actions: { flexDirection: 'row', gap: 4 },
  actionBtn: { padding: 4 },
  surah: { fontWeight: '700', fontStyle: 'italic' },
  arabicBox: { borderRadius: 12, padding: 14, borderWidth: 1 },
  arabicText: { textAlign: 'right', lineHeight: 36, fontWeight: '500' },
  mainText: { lineHeight: 24 },
  source: { fontStyle: 'italic' },
});
