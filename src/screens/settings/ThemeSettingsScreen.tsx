import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeContext';
import { ColorPalette, FontSize, ThemeMode } from '@/theme/colors';

const PALETTES: Array<{ key: ColorPalette; color: string }> = [
  { key: 'green', color: '#16a34a' },
  { key: 'gold', color: '#b45309' },
  { key: 'navy', color: '#1e3a8a' },
  { key: 'purple', color: '#7c3aed' },
];

const FONT_SIZES: FontSize[] = ['sm', 'md', 'lg', 'xl'];

// Arkaplan görselleri assets/images/ altına eklendikçe açılacak
const BACKGROUND_IMAGES: Array<{ key: string; label: string }> = [
  { key: 'none', label: 'Yok' },
  { key: 'mosque', label: 'Cami' },
  { key: 'kaaba', label: 'Kabe' },
  { key: 'quran', label: 'Kuran' },
  { key: 'crescent', label: 'Hilal' },
  { key: 'nature', label: 'Doğa' },
];

export default function ThemeSettingsScreen() {
  const { colors, settings, isDark, fontScale, updateTheme } = useTheme();
  const { t } = useTranslation();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Mod */}
        <SectionTitle label="Mod" colors={colors} fontScale={fontScale} />
        <View style={[styles.segmentRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {(['light', 'dark', 'system'] as ThemeMode[]).map(mode => (
            <TouchableOpacity
              key={mode}
              style={[
                styles.segmentBtn,
                { backgroundColor: settings.mode === mode ? colors.primary : 'transparent' },
              ]}
              onPress={() => updateTheme({ mode })}
            >
              <Text style={[styles.segmentBtnText, {
                color: settings.mode === mode ? '#fff' : colors.textMuted,
                fontSize: 14 * fontScale,
              }]}>
                {t(`themes.mode.${mode}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Renk Paleti */}
        <SectionTitle label="Renk Paleti" colors={colors} fontScale={fontScale} />
        <View style={[styles.paletteRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {PALETTES.map(p => (
            <TouchableOpacity
              key={p.key}
              style={[styles.paletteItem, {
                borderColor: settings.palette === p.key ? p.color : 'transparent',
                borderWidth: 3,
                borderRadius: 12,
              }]}
              onPress={() => updateTheme({ palette: p.key })}
            >
              <View style={[styles.paletteCircle, { backgroundColor: p.color }]} />
              <Text style={[styles.paletteLabel, { color: colors.textSecondary, fontSize: 11 * fontScale }]}>
                {t(`themes.palette.${p.key}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Font Boyutu */}
        <SectionTitle label="Yazı Boyutu" colors={colors} fontScale={fontScale} />
        <View style={[styles.segmentRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {FONT_SIZES.map(size => (
            <TouchableOpacity
              key={size}
              style={[styles.fontBtn, {
                backgroundColor: settings.fontSize === size ? colors.primary : 'transparent',
              }]}
              onPress={() => updateTheme({ fontSize: size })}
            >
              <Text style={{
                color: settings.fontSize === size ? '#fff' : colors.textMuted,
                fontSize: size === 'sm' ? 12 : size === 'md' ? 15 : size === 'lg' ? 18 : 21,
                fontWeight: '700',
              }}>
                A
              </Text>
              <Text style={{ color: settings.fontSize === size ? '#fff' : colors.textMuted, fontSize: 9 }}>
                {t(`themes.fontSize.${size}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Canlı Önizleme */}
        <SectionTitle label="Önizleme" colors={colors} fontScale={fontScale} />
        <View style={[styles.previewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.previewTitle, { color: colors.primary, fontSize: 22 * fontScale }]}>
            Vakitli
          </Text>
          <Text style={[{ color: colors.text, fontSize: 16 * fontScale, fontWeight: '600' }]}>
            Sabah Namazı
          </Text>
          <Text style={[{ color: colors.textMuted, fontSize: 14 * fontScale }]}>
            05:23 • {isDark ? 'Karanlık Tema' : 'Aydınlık Tema'}
          </Text>
          <View style={[styles.badge, { backgroundColor: colors.primary + '22' }]}>
            <Text style={[{ color: colors.primary, fontSize: 12 * fontScale, fontWeight: '600' }]}>
              {t(`themes.palette.${settings.palette}`)} · {t(`themes.mode.${settings.mode}`)} · {t(`themes.fontSize.${settings.fontSize}`)}
            </Text>
          </View>
        </View>

        {/* Arkaplan Görseli */}
        <SectionTitle label={t('themes.background')} colors={colors} fontScale={fontScale} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.bgList}>
            {BACKGROUND_IMAGES.map(bg => (
              <TouchableOpacity
                key={bg.key}
                onPress={() => updateTheme({ backgroundImage: bg.key === 'none' ? null : bg.key })}
                style={[styles.bgItem, {
                  borderColor: (settings.backgroundImage ?? 'none') === bg.key ? colors.primary : colors.border,
                  backgroundColor: colors.surfaceVariant,
                }]}
              >
                <View style={[styles.bgThumb, { backgroundColor: colors.border, justifyContent: 'center', alignItems: 'center' }]}>
                  <Text style={{ fontSize: 24 }}>
                    {bg.key === 'none' ? '✕' : bg.key === 'mosque' ? '🕌' : bg.key === 'kaaba' ? '🕋' : bg.key === 'quran' ? '📖' : bg.key === 'crescent' ? '🌙' : '🌿'}
                  </Text>
                </View>
                <Text style={[styles.bgLabel, { color: colors.textMuted, fontSize: 11 * fontScale }]}>
                  {bg.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

      </ScrollView>
    </SafeAreaView>
  );
}

function SectionTitle({ label, colors, fontScale }: { label: string; colors: any; fontScale: number }) {
  return (
    <Text style={[styles.sectionTitle, { color: colors.textMuted, fontSize: 11 * fontScale }]}>
      {label.toUpperCase()}
    </Text>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16 },
  sectionTitle: { marginTop: 20, marginBottom: 8, fontWeight: '700', letterSpacing: 1 },
  segmentRow: { flexDirection: 'row', borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  segmentBtn: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  segmentBtnText: { fontWeight: '600' },
  fontBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', gap: 2 },
  paletteRow: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    justifyContent: 'space-around',
  },
  paletteItem: { alignItems: 'center', gap: 6, padding: 8 },
  paletteCircle: { width: 48, height: 48, borderRadius: 24 },
  paletteLabel: { fontWeight: '500' },
  previewCard: { borderRadius: 16, padding: 20, borderWidth: 1, gap: 8, marginBottom: 4 },
  previewTitle: { fontWeight: '900' },
  badge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, alignSelf: 'flex-start' },
  bgList: { flexDirection: 'row', gap: 10, paddingBottom: 8 },
  bgItem: { borderRadius: 12, overflow: 'hidden', borderWidth: 2, width: 80 },
  bgThumb: { width: 80, height: 80 },
  bgLabel: { textAlign: 'center', paddingVertical: 5, fontWeight: '500' },
});
