import dayjs from 'dayjs';
import { storage } from '@/services/encryption/mmkv';
import PRESETS from '@/../data/tasbihPresets.json';
import type { TasbihItem } from '@/types/tasbih';

const KEY_CUSTOM = 'tasbih_custom';
const dayKey = (date?: string) => `tasbih_log_${date ?? dayjs().format('YYYY-MM-DD')}`;

export function getPresets(): TasbihItem[] {
  return PRESETS as TasbihItem[];
}

export function getCustomTasbihs(): TasbihItem[] {
  try {
    const raw = storage.getString(KEY_CUSTOM);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCustomTasbih(item: TasbihItem): void {
  const list = getCustomTasbihs();
  const idx = list.findIndex(t => t.id === item.id);
  if (idx >= 0) list[idx] = item;
  else list.push(item);
  storage.set(KEY_CUSTOM, JSON.stringify(list));
}

export function deleteCustomTasbih(id: string): void {
  const list = getCustomTasbihs().filter(t => t.id !== id);
  storage.set(KEY_CUSTOM, JSON.stringify(list));
}

export function getAllTasbihs(): TasbihItem[] {
  return [...getPresets(), ...getCustomTasbihs()];
}

export function getTasbihById(id: string): TasbihItem | undefined {
  return getAllTasbihs().find(t => t.id === id);
}

type DayLog = Record<string, number>;

export function getDayLog(date?: string): DayLog {
  try {
    const raw = storage.getString(dayKey(date));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getTodayCount(tasbihId: string): number {
  return getDayLog()[tasbihId] ?? 0;
}

export function incrementTodayCount(tasbihId: string, by = 1): number {
  const log = getDayLog();
  const next = (log[tasbihId] ?? 0) + by;
  storage.set(dayKey(), JSON.stringify({ ...log, [tasbihId]: next }));
  return next;
}

export function resetTodayCount(tasbihId: string): void {
  const log = getDayLog();
  storage.set(dayKey(), JSON.stringify({ ...log, [tasbihId]: 0 }));
}

export function getTodayTotal(): number {
  return Object.values(getDayLog()).reduce((s, c) => s + c, 0);
}

export function getWeeklyData(): Array<{ date: string; count: number }> {
  return Array.from({ length: 7 }, (_, i) => {
    const date = dayjs().subtract(6 - i, 'day').format('YYYY-MM-DD');
    const count = Object.values(getDayLog(date)).reduce((s, c) => s + c, 0);
    return { date, count };
  });
}
