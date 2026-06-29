import React from 'react';
import { TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type IconName = keyof typeof ICON_MAP;

const ICON_MAP: Record<string, keyof typeof Ionicons.glyphMap> = {
  fajr: 'moon',
  sunrise: 'sunny',
  dhuhr: 'sunny',
  asr: 'partly-sunny',
  maghrib: 'partly-sunny',
  isha: 'moon',
  qibla: 'compass',
  tasbih: 'heart',
  radio: 'radio',
  home: 'home',
  times: 'time',
  settings: 'settings',
  more: 'ellipsis-horizontal',
  mosque: 'business',
  kaaba: 'cube',
  quran: 'book',
  crescent: 'moon',
  nature: 'leaf',
};

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  style?: TextStyle;
}

export default function Icon({ name, size = 24, color = '#fff', style }: IconProps) {
  const iconName = ICON_MAP[name] || 'help-circle';
  return <Ionicons name={iconName} size={size} color={color} style={style} />;
}
