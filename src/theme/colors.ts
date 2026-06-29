export type ColorPalette = 'green' | 'gold' | 'navy' | 'purple';
export type ThemeMode = 'light' | 'dark' | 'system';
export type FontSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  background: string;
  surface: string;
  surfaceVariant: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  error: string;
  success: string;
  warning: string;
  card: string;
  tabBar: string;
  tabBarActive: string;
  tabBarInactive: string;
}

const PALETTES: Record<ColorPalette, { light: ThemeColors; dark: ThemeColors }> = {
  green: {
    light: {
      primary: '#16a34a',
      primaryLight: '#4ade80',
      primaryDark: '#15803d',
      background: '#f8fafc',
      surface: '#ffffff',
      surfaceVariant: '#f1f5f9',
      text: '#0f172a',
      textSecondary: '#334155',
      textMuted: '#64748b',
      border: '#e2e8f0',
      error: '#dc2626',
      success: '#16a34a',
      warning: '#d97706',
      card: '#ffffff',
      tabBar: '#ffffff',
      tabBarActive: '#16a34a',
      tabBarInactive: '#94a3b8',
    },
    dark: {
      primary: '#4ade80',
      primaryLight: '#86efac',
      primaryDark: '#22c55e',
      background: '#0a0f0d',
      surface: '#111d14',
      surfaceVariant: '#1a2e1f',
      text: '#f0fdf4',
      textSecondary: '#bbf7d0',
      textMuted: '#6b7280',
      border: '#1f2d23',
      error: '#f87171',
      success: '#4ade80',
      warning: '#fbbf24',
      card: '#111d14',
      tabBar: '#0d1a10',
      tabBarActive: '#4ade80',
      tabBarInactive: '#4b5563',
    },
  },
  gold: {
    light: {
      primary: '#b45309',
      primaryLight: '#f59e0b',
      primaryDark: '#92400e',
      background: '#fefce8',
      surface: '#ffffff',
      surfaceVariant: '#fef9c3',
      text: '#1c1917',
      textSecondary: '#44403c',
      textMuted: '#78716c',
      border: '#e7e5e4',
      error: '#dc2626',
      success: '#16a34a',
      warning: '#d97706',
      card: '#ffffff',
      tabBar: '#ffffff',
      tabBarActive: '#b45309',
      tabBarInactive: '#a8a29e',
    },
    dark: {
      primary: '#fbbf24',
      primaryLight: '#fcd34d',
      primaryDark: '#f59e0b',
      background: '#0f0e0a',
      surface: '#1c1a10',
      surfaceVariant: '#292519',
      text: '#fef9c3',
      textSecondary: '#fde68a',
      textMuted: '#6b7280',
      border: '#292519',
      error: '#f87171',
      success: '#4ade80',
      warning: '#fbbf24',
      card: '#1c1a10',
      tabBar: '#141209',
      tabBarActive: '#fbbf24',
      tabBarInactive: '#4b5563',
    },
  },
  navy: {
    light: {
      primary: '#1e3a8a',
      primaryLight: '#3b82f6',
      primaryDark: '#1e40af',
      background: '#f8faff',
      surface: '#ffffff',
      surfaceVariant: '#eff6ff',
      text: '#0f172a',
      textSecondary: '#1e293b',
      textMuted: '#64748b',
      border: '#dbeafe',
      error: '#dc2626',
      success: '#16a34a',
      warning: '#d97706',
      card: '#ffffff',
      tabBar: '#ffffff',
      tabBarActive: '#1e3a8a',
      tabBarInactive: '#94a3b8',
    },
    dark: {
      primary: '#60a5fa',
      primaryLight: '#93c5fd',
      primaryDark: '#3b82f6',
      background: '#070c1a',
      surface: '#0f172a',
      surfaceVariant: '#1e2d4a',
      text: '#eff6ff',
      textSecondary: '#bfdbfe',
      textMuted: '#6b7280',
      border: '#1e2d4a',
      error: '#f87171',
      success: '#4ade80',
      warning: '#fbbf24',
      card: '#0f172a',
      tabBar: '#070c1a',
      tabBarActive: '#60a5fa',
      tabBarInactive: '#4b5563',
    },
  },
  purple: {
    light: {
      primary: '#7c3aed',
      primaryLight: '#a78bfa',
      primaryDark: '#6d28d9',
      background: '#faf5ff',
      surface: '#ffffff',
      surfaceVariant: '#f5f3ff',
      text: '#1e1b4b',
      textSecondary: '#3730a3',
      textMuted: '#6b7280',
      border: '#e9d5ff',
      error: '#dc2626',
      success: '#16a34a',
      warning: '#d97706',
      card: '#ffffff',
      tabBar: '#ffffff',
      tabBarActive: '#7c3aed',
      tabBarInactive: '#94a3b8',
    },
    dark: {
      primary: '#a78bfa',
      primaryLight: '#c4b5fd',
      primaryDark: '#8b5cf6',
      background: '#0d0a1a',
      surface: '#130f24',
      surfaceVariant: '#1e1a35',
      text: '#f5f3ff',
      textSecondary: '#ddd6fe',
      textMuted: '#6b7280',
      border: '#1e1a35',
      error: '#f87171',
      success: '#4ade80',
      warning: '#fbbf24',
      card: '#130f24',
      tabBar: '#0d0a1a',
      tabBarActive: '#a78bfa',
      tabBarInactive: '#4b5563',
    },
  },
};

export const FONT_SCALE: Record<FontSize, number> = {
  sm: 0.85,
  md: 1,
  lg: 1.15,
  xl: 1.3,
};

export function getColors(palette: ColorPalette, mode: 'light' | 'dark'): ThemeColors {
  return PALETTES[palette][mode];
}

export { PALETTES };
