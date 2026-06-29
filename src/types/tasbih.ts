export interface TasbihItem {
  id: string;
  nameTr: string;
  arabicText: string;
  transliteration?: string;
  meaningTr?: string;
  meaningEn?: string;
  targetCount: number;
  isPreset: boolean;
}

export interface TasbihLog {
  id: string;
  tasbihId: string;
  date: string; // YYYY-MM-DD
  count: number;
}

export interface TasbihPlan {
  id: string;
  name: string;
  items: Array<{ tasbihId: string; targetCount: number }>;
  timeOfDay: 'morning' | 'evening' | 'anytime';
  reminderTime?: string; // HH:mm
}

export interface TasbihStats {
  totalCount: number;
  todayCount: number;
  weeklyData: Array<{ date: string; count: number }>;
  mostUsed: string; // tasbihId
}
