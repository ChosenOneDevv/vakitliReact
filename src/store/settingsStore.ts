import { create } from 'zustand';
import { Madhab, NotificationSettings } from '@/types/prayer';
import { SupportedLanguage } from '@/i18n';
import { storage } from '@/services/encryption/mmkv';

interface SettingsState {
  madhab: Madhab;
  language: SupportedLanguage;
  notifications: NotificationSettings;
  setMadhab: (madhab: Madhab) => void;
  setLanguage: (language: SupportedLanguage) => void;
  updateNotifications: (partial: Partial<NotificationSettings>) => void;
}

const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  enabled: true,
  fajr: { atTime: true, beforeMinutes: 15, azanSound: true },
  dhuhr: { atTime: true, beforeMinutes: 10, azanSound: true },
  asr: { atTime: true, beforeMinutes: 10, azanSound: true },
  maghrib: { atTime: true, beforeMinutes: 10, azanSound: true },
  isha: { atTime: true, beforeMinutes: 10, azanSound: true },
  azanStyle: 'turkey',
  persistentCountdown: true,
};

function loadSettings() {
  const raw = storage.getString('app_settings');
  if (!raw) return null;
  return JSON.parse(raw) as Pick<SettingsState, 'madhab' | 'language' | 'notifications'>;
}

export const useSettingsStore = create<SettingsState>((set, get) => {
  const saved = loadSettings();
  return {
    madhab: saved?.madhab ?? 'hanafi',
    language: saved?.language ?? 'tr',
    notifications: saved?.notifications ?? DEFAULT_NOTIFICATIONS,
    setMadhab: madhab => {
      set({ madhab });
      saveSettings(get());
    },
    setLanguage: language => {
      set({ language });
      saveSettings(get());
    },
    updateNotifications: partial => {
      const next = { ...get().notifications, ...partial };
      set({ notifications: next });
      saveSettings({ ...get(), notifications: next });
    },
  };
});

function saveSettings(state: SettingsState) {
  storage.set(
    'app_settings',
    JSON.stringify({ madhab: state.madhab, language: state.language, notifications: state.notifications }),
  );
}
