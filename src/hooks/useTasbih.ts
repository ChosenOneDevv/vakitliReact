import { useState, useCallback, useEffect, useRef } from 'react';
import { Vibration } from 'react-native';
import {
  getAllTasbihs,
  getPresets,
  getCustomTasbihs,
  getTasbihById,
  getTodayCount,
  incrementTodayCount,
  resetTodayCount,
  deleteCustomTasbih,
  saveCustomTasbih,
  getTodayTotal,
  getWeeklyData,
} from '@/services/tasbih/tasbihService';
import type { TasbihItem } from '@/types/tasbih';

export function useTasbihList() {
  const [presets, setPresets] = useState<TasbihItem[]>([]);
  const [customs, setCustoms] = useState<TasbihItem[]>([]);
  const [todayTotal, setTodayTotal] = useState(0);
  const [weeklyData, setWeeklyData] = useState<Array<{ date: string; count: number }>>([]);

  const reload = useCallback(() => {
    setPresets(getPresets());
    setCustoms(getCustomTasbihs());
    setTodayTotal(getTodayTotal());
    setWeeklyData(getWeeklyData());
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const todayCountFor = useCallback((id: string) => getTodayCount(id), []);

  const addCustom = useCallback((item: TasbihItem) => {
    saveCustomTasbih(item);
    reload();
  }, [reload]);

  const removeCustom = useCallback((id: string) => {
    deleteCustomTasbih(id);
    reload();
  }, [reload]);

  return { presets, customs, todayTotal, weeklyData, todayCountFor, addCustom, removeCustom, reload };
}

export function useTasbihCounter(tasbihId: string) {
  const item = getTasbihById(tasbihId);
  const [count, setCount] = useState(() => getTodayCount(tasbihId));
  const [targetReached, setTargetReached] = useState(false);
  const prevTarget = useRef(false);

  const target = item?.targetCount ?? 33;

  useEffect(() => {
    const reached = count >= target;
    if (reached && !prevTarget.current) {
      Vibration.vibrate([0, 100, 50, 100, 50, 200]);
    }
    prevTarget.current = reached;
    setTargetReached(reached);
  }, [count, target]);

  const tap = useCallback(() => {
    const next = incrementTodayCount(tasbihId);
    setCount(next);
    Vibration.vibrate(30);
  }, [tasbihId]);

  const reset = useCallback(() => {
    resetTodayCount(tasbihId);
    setCount(0);
    prevTarget.current = false;
    setTargetReached(false);
  }, [tasbihId]);

  return { item, count, target, targetReached, tap, reset };
}
