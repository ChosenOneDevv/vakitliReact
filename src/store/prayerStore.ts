import { create } from 'zustand';
import { PrayerTimes, PrayerLog, KazaCount, Location } from '@/types/prayer';

interface PrayerState {
  todayTimes: PrayerTimes | null;
  monthlyTimes: PrayerTimes[];
  todayLog: PrayerLog | null;
  kazaCount: KazaCount | null;
  location: Location | null;
  isLoading: boolean;
  error: string | null;
  setTodayTimes: (times: PrayerTimes) => void;
  setMonthlyTimes: (times: PrayerTimes[]) => void;
  setTodayLog: (log: PrayerLog | null) => void;
  setKazaCount: (kaza: KazaCount | null) => void;
  setLocation: (location: Location) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const usePrayerStore = create<PrayerState>(set => ({
  todayTimes: null,
  monthlyTimes: [],
  todayLog: null,
  kazaCount: null,
  location: null,
  isLoading: false,
  error: null,
  setTodayTimes: todayTimes => set({ todayTimes }),
  setMonthlyTimes: monthlyTimes => set({ monthlyTimes }),
  setTodayLog: todayLog => set({ todayLog }),
  setKazaCount: kazaCount => set({ kazaCount }),
  setLocation: location => set({ location }),
  setLoading: isLoading => set({ isLoading }),
  setError: error => set({ error }),
}));
