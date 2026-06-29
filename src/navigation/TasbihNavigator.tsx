import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '@/theme/ThemeContext';
import TasbihListScreen from '@/screens/tasbih/TasbihListScreen';
import TasbihCounterScreen from '@/screens/tasbih/TasbihCounterScreen';

export type TasbihStackParamList = {
  TasbihList: undefined;
  TasbihCounter: { tasbihId: string };
};

const Stack = createNativeStackNavigator<TasbihStackParamList>();

export default function TasbihNavigator() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="TasbihList" component={TasbihListScreen} />
      <Stack.Screen name="TasbihCounter" component={TasbihCounterScreen} />
    </Stack.Navigator>
  );
}
