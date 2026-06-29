import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '@/theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import MoreMenuScreen from '@/screens/home/MoreMenuScreen';
import PrayerTrackingScreen from '@/screens/prayer-tracking/PrayerTrackingScreen';
import KazaTrackingScreen from '@/screens/kaza/KazaTrackingScreen';
import KazaCalculatorScreen from '@/screens/kaza/KazaCalculatorScreen';
import QuranRadioScreen from '@/screens/quran-radio/QuranRadioScreen';
import WomenSectionScreen from '@/screens/women/WomenSectionScreen';
import SunnahLessonsScreen from '@/screens/sunnah/SunnahLessonsScreen';
import DuaListScreen from '@/screens/content/DuaListScreen';
import ContentScreen from '@/screens/content/ContentScreen';
import SettingsScreen from '@/screens/settings/SettingsScreen';
import ThemeSettingsScreen from '@/screens/settings/ThemeSettingsScreen';
import NotificationSettingsScreen from '@/screens/settings/NotificationSettingsScreen';

export type MoreStackParamList = {
  MoreMenu: undefined;
  PrayerTracking: undefined;
  KazaTracking: undefined;
  KazaCalculator: undefined;
  QuranRadio: undefined;
  WomenSection: undefined;
  SunnahLessons: undefined;
  DuaList: undefined;
  Content: { tab?: 'hadith' | 'ayah' | 'dua' };
  Settings: undefined;
  ThemeSettings: undefined;
  NotificationSettings: undefined;
};

const Stack = createNativeStackNavigator<MoreStackParamList>();

export default function MoreStackNavigator() {
  const { colors } = useTheme();
  const { t } = useTranslation();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="MoreMenu" component={MoreMenuScreen} options={{ title: t('tabs.more') }} />
      <Stack.Screen name="PrayerTracking" component={PrayerTrackingScreen} options={{ title: t('tracking.title') }} />
      <Stack.Screen name="KazaTracking" component={KazaTrackingScreen} options={{ title: t('tracking.kazaTitle') }} />
      <Stack.Screen name="KazaCalculator" component={KazaCalculatorScreen} options={{ title: 'Kaza Hesaplayıcı' }} />
      <Stack.Screen name="QuranRadio" component={QuranRadioScreen} options={{ title: t('radio.title') }} />
      <Stack.Screen name="WomenSection" component={WomenSectionScreen} options={{ title: t('women.title') }} />
      <Stack.Screen name="SunnahLessons" component={SunnahLessonsScreen} options={{ title: t('sunnah.title') }} />
      <Stack.Screen name="DuaList" component={DuaListScreen} options={{ title: t('content.dua') }} />
      <Stack.Screen name="Content" component={ContentScreen} options={{ title: t('app.name') }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: t('settings.title') }} />
      <Stack.Screen name="ThemeSettings" component={ThemeSettingsScreen} options={{ title: t('themes.mode.light') }} />
      <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} options={{ title: t('settings.notifications') }} />
    </Stack.Navigator>
  );
}
