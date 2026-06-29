import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeContext';
import HomeScreen from '@/screens/home/HomeScreen';
import PrayerTimesNavigator from './PrayerTimesNavigator';
import QiblaScreen from '@/screens/qibla/QiblaScreen';
import TasbihNavigator from './TasbihNavigator';
import MoreStackNavigator from './MoreStackNavigator';

export type MainTabParamList = {
  Home: undefined;
  PrayerTimes: undefined;
  Qibla: undefined;
  Tasbih: undefined;
  More: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarLabelStyle: { fontSize: 11 },
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: t('tabs.home') }} />
      <Tab.Screen name="PrayerTimes" component={PrayerTimesNavigator} options={{ title: t('tabs.times') }} />
      <Tab.Screen name="Qibla" component={QiblaScreen} options={{ title: t('tabs.qibla') }} />
      <Tab.Screen name="Tasbih" component={TasbihNavigator} options={{ title: t('tabs.tasbih') }} />
      <Tab.Screen name="More" component={MoreStackNavigator} options={{ title: t('tabs.more') }} />
    </Tab.Navigator>
  );
}
