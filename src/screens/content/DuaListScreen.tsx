import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, Share,
  StyleSheet, LayoutAnimation, Platform, UIManager,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeContext';
import { getDuasByCategory, Dua } from '@/services/content/contentService';
import { useItemFavorite } from '@/hooks/useDailyContent';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

export default function DuaListScreen() {
  const { colors, fontScale } = useTheme();
  const { i18n } = useTranslation();
  const lang = i18n.language as 'tr' | 'en';
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const byCategory = getDuasByCategory();
  const categories = Object.keys(byCategory);

  function toggle(id: number) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId(prev => prev === id ? null : id);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {categories.map(cat => {
          const items = byCategory[cat];
          return (
            <View key={cat} style={{ gap: 8 }}>
              <Text style={[styles.catLabel, { color: colors.primary, fontSize: 13 * fontScale }]}>
                {items[0].categoryTr === cat
                  ? (lang === 'tr' ? cat : items[0].categoryEn)
                  : cat
                }
              </Text>
              {items.map(dua => (
                <DuaRow
                  key={dua.id}
                  dua={dua}
                  lang={lang}
                  colors={colors}
                  fontScale={fontScale}
                  expanded={expandedId === dua.id}
                  onPress={() => toggle(dua.id)}
                />
              ))}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

interface DuaRowProps {
  dua: Dua;
  lang: 'tr' | 'en';
  colors: any;
  fontScale: number;
  expanded: boolean;
  onPress: () => void;
}

function DuaRow({ dua, lang, colors, fontScale, expanded, onPress }: DuaRowProps) {
  const { fav, toggle: toggleFav } = useItemFavorite('dua', dua.id);

  return (
    <View style={[styles.duaCard, { backgroundColor: colors.surface, borderColor: expanded ? colors.primary : colors.border }]}>

      {/* Header row */}
      <TouchableOpacity style={styles.duaHeader} onPress={onPress} activeOpacity={0.7}>
        <Text style={{ fontSize: 20 }}>🤲</Text>
        <Text style={[styles.duaTitle, { color: colors.text, fontSize: 14 * fontScale }]}>
          {lang === 'tr' ? dua.titleTr : dua.titleEn}
        </Text>
        <Text style={[{ color: colors.textMuted, fontSize: 16 }]}>{expanded ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {/* Expanded content */}
      {expanded && (
        <View style={{ gap: 12 }}>
          {/* Arabic */}
          <View style={[styles.arabicBox, { backgroundColor: colors.primary + '10', borderColor: colors.primary + '30' }]}>
            <Text style={[styles.arabicText, { color: colors.text, fontSize: 18 * fontScale }]}>
              {dua.ar}
            </Text>
          </View>

          {/* Translation */}
          <Text style={[styles.transText, { color: colors.text, fontSize: 14 * fontScale }]}>
            {lang === 'tr' ? dua.tr : dua.en}
          </Text>

          {/* Source */}
          <Text style={[styles.source, { color: colors.textMuted, fontSize: 12 * fontScale }]}>
            — {dua.source}
          </Text>

          {/* Actions */}
          <View style={styles.duaActions}>
            <TouchableOpacity style={[styles.duaActionBtn, { borderColor: colors.border }]} onPress={toggleFav}>
              <Text style={{ fontSize: 18 }}>{fav ? '❤️' : '🤍'}</Text>
              <Text style={[{ color: colors.textMuted, fontSize: 12 * fontScale }]}>
                {lang === 'tr' ? 'Favori' : 'Favorite'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.duaActionBtn, { borderColor: colors.border }]}
              onPress={() => Share.share({ message: `${lang === 'tr' ? dua.titleTr : dua.titleEn}\n\n${dua.ar}\n\n${lang === 'tr' ? dua.tr : dua.en}\n\nKaynak: ${dua.source}` })}
            >
              <Text style={{ fontSize: 18 }}>📤</Text>
              <Text style={[{ color: colors.textMuted, fontSize: 12 * fontScale }]}>
                {lang === 'tr' ? 'Paylaş' : 'Share'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 16, paddingBottom: 40 },
  catLabel: { fontWeight: '800', letterSpacing: 0.8, textTransform: 'uppercase' },
  duaCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  duaHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  duaTitle: { flex: 1, fontWeight: '600' },
  arabicBox: { borderRadius: 10, padding: 12, borderWidth: 1 },
  arabicText: { textAlign: 'right', lineHeight: 32 },
  transText: { lineHeight: 22 },
  source: { fontStyle: 'italic' },
  duaActions: { flexDirection: 'row', gap: 8 },
  duaActionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
});
