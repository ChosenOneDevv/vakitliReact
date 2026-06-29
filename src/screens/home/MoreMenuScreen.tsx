import React from 'react';
import { ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MoreStackParamList } from '@/navigation/MoreStackNavigator';
import { useNavigation } from '@react-navigation/native';

type Nav = NativeStackNavigationProp<MoreStackParamList>;

const MENU_ITEMS: Array<{ key: keyof MoreStackParamList; labelKey: string }> = [
  { key: 'PrayerTracking', labelKey: 'tracking.title' },
  { key: 'KazaTracking', labelKey: 'tracking.kazaTitle' },
  { key: 'QuranRadio', labelKey: 'radio.title' },
  { key: 'WomenSection', labelKey: 'women.title' },
  { key: 'SunnahLessons', labelKey: 'sunnah.title' },
  { key: 'DuaList', labelKey: 'content.dua' },
  { key: 'Content', labelKey: 'home.dailyHadith' },
  { key: 'Settings', labelKey: 'settings.title' },
];

export default function MoreMenuScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView>
        {MENU_ITEMS.map(item => (
          <TouchableOpacity
            key={item.key}
            style={[styles.row, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}
            onPress={() => navigation.navigate(item.key as any)}
          >
            <Text style={[styles.label, { color: colors.text }]}>{t(item.labelKey)}</Text>
            <Text style={[styles.arrow, { color: colors.textMuted }]}>›</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, borderBottomWidth: 1 },
  label: { fontSize: 16 },
  arrow: { fontSize: 22 },
});
