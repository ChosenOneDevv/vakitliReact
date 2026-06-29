import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '@/theme/ThemeContext';
import PrayerTimesScreen from '@/screens/prayer-times/PrayerTimesScreen';
import ImsakiyeScreen from '@/screens/prayer-times/ImsakiyeScreen';
import CitySelectScreen from '@/screens/prayer-times/CitySelectScreen';

export type PrayerTimesStackParamList = {
  PrayerTimesList: undefined;
  Imsakiye: undefined;
  CitySelect: undefined;
};

const Stack = createNativeStackNavigator<PrayerTimesStackParamList>();

export default function PrayerTimesNavigator() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="PrayerTimesList" component={PrayerTimesScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Imsakiye" component={ImsakiyeScreen} options={{ title: 'İmsakiye' }} />
      <Stack.Screen name="CitySelect" component={CitySelectScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}
