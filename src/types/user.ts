import { Madhab, Location, NotificationSettings } from './prayer';
import { ColorPalette, FontSize, ThemeMode } from '@/theme/colors';
import { SupportedLanguage } from '@/i18n';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  language: SupportedLanguage;
  madhab: Madhab;
  location: Location;
  theme: {
    mode: ThemeMode;
    palette: ColorPalette;
    fontSize: FontSize;
    backgroundImage: string | null;
  };
  notifications: NotificationSettings;
  onboardingCompleted: boolean;
  createdAt: number;
}
