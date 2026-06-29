export type BleedingType = 'hayz' | 'nifas' | 'istihadha';
export type BloodColor = 'black' | 'red' | 'yellow' | 'muddy' | 'clear';
export type Madhab = 'hanafi' | 'shafi' | 'maliki' | 'hanbali';

export interface PeriodRecord {
  id: string;
  startDate: string; // YYYY-MM-DD
  endDate: string | null; // null = ongoing
  type: BleedingType;
  bloodColor?: BloodColor;
  notes?: string;
  // Computed by fiqhHelpers
  computedType?: BleedingType; // may differ from user input after fiqh calc
  daysCount?: number;
}

export interface WomenTrackingState {
  madhab: Madhab;
  records: PeriodRecord[];
  lastPeriodStart: string | null;
  averageCycleLength: number; // days
  averagePeriodLength: number; // days
}

export interface FiqhStatus {
  isExemptFromPrayer: boolean;
  isExemptFromFasting: boolean;
  currentType: BleedingType | null;
  fastingMakeupRequired: number; // days to make up
}
