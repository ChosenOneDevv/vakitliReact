import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance } from 'react-native';
import {
  ColorPalette,
  FontSize,
  FONT_SCALE,
  ThemeColors,
  ThemeMode,
  getColors,
} from './colors';
import { storage } from '@/services/encryption/mmkv';

interface ThemeSettings {
  mode: ThemeMode;
  palette: ColorPalette;
  fontSize: FontSize;
  backgroundImage: string | null;
}

interface ThemeContextValue {
  colors: ThemeColors;
  settings: ThemeSettings;
  isDark: boolean;
  fontScale: number;
  updateTheme: (partial: Partial<ThemeSettings>) => void;
}

const DEFAULT_SETTINGS: ThemeSettings = {
  mode: 'system',
  palette: 'green',
  fontSize: 'md',
  backgroundImage: null,
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(() => {
    const stored = storage.getString('theme_settings');
    return stored ? (JSON.parse(stored) as ThemeSettings) : DEFAULT_SETTINGS;
  });

  const [systemColorScheme, setSystemColorScheme] = useState<'light' | 'dark'>(
    Appearance.getColorScheme() ?? 'light',
  );

  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemColorScheme(colorScheme ?? 'light');
    });
    return () => sub.remove();
  }, []);

  const isDark = useMemo(() => {
    if (settings.mode === 'system') return systemColorScheme === 'dark';
    return settings.mode === 'dark';
  }, [settings.mode, systemColorScheme]);

  const colors = useMemo(
    () => getColors(settings.palette, isDark ? 'dark' : 'light'),
    [settings.palette, isDark],
  );

  const fontScale = FONT_SCALE[settings.fontSize];

  const updateTheme = useCallback((partial: Partial<ThemeSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial };
      storage.set('theme_settings', JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ colors, settings, isDark, fontScale, updateTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be inside ThemeProvider');
  return ctx;
}
