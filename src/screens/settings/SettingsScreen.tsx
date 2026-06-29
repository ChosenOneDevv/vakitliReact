import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MoreStackParamList } from '@/navigation/MoreStackNavigator';
import { useTheme } from '@/theme/ThemeContext';
import { useSettingsStore } from '@/store/settingsStore';
import { useAuthStore } from '@/store/authStore';
import { signOut, deleteAccount } from '@/services/firebase/auth';
import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import type { Madhab } from '@/types/prayer';
import type { SupportedLanguage } from '@/i18n';

type Nav = NativeStackNavigationProp<MoreStackParamList, 'Settings'>;

const MADHABS: Array<{ key: Madhab; labelTr: string }> = [
  { key: 'hanafi', labelTr: 'Hanefi' },
  { key: 'shafi', labelTr: 'Şafii' },
  { key: 'maliki', labelTr: 'Maliki' },
  { key: 'hanbali', labelTr: 'Hanbeli' },
];

const LANGUAGES: Array<{ key: SupportedLanguage; label: string }> = [
  { key: 'tr', label: 'Türkçe' },
  { key: 'en', label: 'English' },
];

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Text style={[styles.rowLabel, { color: colors.textSecondary }]}>{label}</Text>
      <View style={styles.rowValue}>{children}</View>
    </View>
  );
}

function SectionHeader({ title }: { title: string }) {
  const { colors } = useTheme();
  return (
    <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>{title}</Text>
  );
}

function NavRow({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      style={[styles.navRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={onPress}
    >
      <Text style={[styles.navRowText, { color: danger ? '#e53e3e' : colors.text }]}>{label}</Text>
      <Text style={[styles.navRowArrow, { color: colors.textSecondary }]}>›</Text>
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const { t } = useTranslation();
  const { madhab, language, setMadhab, setLanguage } = useSettingsStore();
  const { user, profile } = useAuthStore();

  const handleLanguage = (lang: SupportedLanguage) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  const handleSignOut = () => {
    Alert.alert(t('settings.logout'), 'Çıkış yapmak istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      { text: 'Çıkış', style: 'destructive', onPress: signOut },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      t('settings.deleteAccount'),
      'Hesabınız ve tüm verileriniz kalıcı olarak silinecektir. Bu işlem geri alınamaz.',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Hesabı Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccount();
            } catch {
              Alert.alert('Hata', 'Hesap silinirken bir hata oluştu. Lütfen tekrar giriş yapıp deneyin.');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={[styles.root, { backgroundColor: colors.background }]} contentContainerStyle={{ paddingBottom: 48 }}>
      {/* Profile card */}
      <View style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.primary + '33' }]}>
          <Text style={[styles.avatarText, { color: colors.primary }]}>
            {profile?.displayName?.[0]?.toUpperCase() ?? user?.email?.[0]?.toUpperCase() ?? '?'}
          </Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={[styles.profileName, { color: colors.text }]}>
            {profile?.displayName ?? 'Kullanıcı'}
          </Text>
          <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
            {user?.email ?? ''}
          </Text>
        </View>
      </View>

      {/* App settings */}
      <SectionHeader title="UYGULAMA" />
      <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <SettingRow label={t('settings.language')}>
          <View style={styles.chipRow}>
            {LANGUAGES.map(l => (
              <TouchableOpacity
                key={l.key}
                style={[styles.chip, { borderColor: language === l.key ? colors.primary : colors.border, backgroundColor: language === l.key ? colors.primary + '22' : 'transparent' }]}
                onPress={() => handleLanguage(l.key)}
              >
                <Text style={[styles.chipText, { color: language === l.key ? colors.primary : colors.textSecondary }]}>{l.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </SettingRow>

        <SettingRow label={t('settings.madhab')}>
          <View style={styles.chipRow}>
            {MADHABS.map(m => (
              <TouchableOpacity
                key={m.key}
                style={[styles.chip, { borderColor: madhab === m.key ? colors.primary : colors.border, backgroundColor: madhab === m.key ? colors.primary + '22' : 'transparent' }]}
                onPress={() => setMadhab(m.key)}
              >
                <Text style={[styles.chipText, { color: madhab === m.key ? colors.primary : colors.textSecondary }]}>{m.labelTr}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </SettingRow>
      </View>

      {/* Appearance */}
      <SectionHeader title="GÖRÜNÜM & BİLDİRİMLER" />
      <NavRow label={t('settings.theme')} onPress={() => navigation.navigate('ThemeSettings')} />
      <NavRow label={t('settings.notifications')} onPress={() => navigation.navigate('NotificationSettings')} />

      {/* Account */}
      <SectionHeader title="HESAP" />
      <NavRow label={t('settings.logout')} onPress={handleSignOut} />
      <NavRow label={t('settings.deleteAccount')} onPress={handleDeleteAccount} danger />

      {/* About */}
      <SectionHeader title="HAKKINDA" />
      <View style={[styles.aboutBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.aboutLine, { color: colors.textSecondary }]}>Vakitli v1.0.0</Text>
        <Text style={[styles.aboutLine, { color: colors.textSecondary }]}>İslami Yaşam Asistanı</Text>
        <Text style={[styles.aboutLine, { color: colors.textSecondary }]}>© 2026 com.turen.vakitli</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    margin: 16, borderRadius: 16, borderWidth: 1, padding: 16,
  },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 24, fontWeight: '800' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 17, fontWeight: '700' },
  profileEmail: { fontSize: 13, marginTop: 2 },
  sectionHeader: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, marginLeft: 20, marginBottom: 6, marginTop: 16 },
  section: { marginHorizontal: 16, borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  row: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, gap: 8 },
  rowLabel: { fontSize: 13, fontWeight: '600' },
  rowValue: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 5 },
  chipText: { fontSize: 13, fontWeight: '600' },
  navRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginHorizontal: 16, marginBottom: 8, borderRadius: 14, borderWidth: 1, padding: 16,
  },
  navRowText: { fontSize: 15 },
  navRowArrow: { fontSize: 20 },
  aboutBox: {
    marginHorizontal: 16, borderRadius: 14, borderWidth: 1, padding: 16, gap: 4,
  },
  aboutLine: { fontSize: 13, textAlign: 'center' },
});
