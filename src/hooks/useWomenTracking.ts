import { useState, useCallback, useEffect } from 'react';
import {
  getRecords,
  addRecord,
  updateRecord,
  deleteRecord,
  getOngoingRecord,
  getFiqhStatus,
  getPin,
  setPin,
  getStats,
} from '@/services/women/womenService';
import type { PeriodRecord, FiqhStatus } from '@/types/women';

export function useWomenTracking() {
  const [records, setRecords] = useState<PeriodRecord[]>([]);
  const [ongoing, setOngoing] = useState<PeriodRecord | null>(null);
  const [fiqhStatus, setFiqhStatus] = useState<FiqhStatus>({
    isExemptFromPrayer: false,
    isExemptFromFasting: false,
    currentType: null,
    fastingMakeupRequired: 0,
  });
  const [stats, setStats] = useState({ total: 0, avgLength: 0, avgCycle: 0 });

  const reload = useCallback(() => {
    const r = getRecords();
    setRecords(r);
    setOngoing(getOngoingRecord());
    setFiqhStatus(getFiqhStatus());
    setStats(getStats());
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const startPeriod = useCallback((type: 'hayz' | 'nifas', startDate: string) => {
    const record: PeriodRecord = {
      id: `period_${Date.now()}`,
      startDate,
      endDate: null,
      type,
    };
    addRecord(record);
    reload();
  }, [reload]);

  const endPeriod = useCallback((id: string, endDate: string) => {
    const r = getRecords().find(rec => rec.id === id);
    if (!r) return;
    updateRecord({ ...r, endDate });
    reload();
  }, [reload]);

  const removeRecord = useCallback((id: string) => {
    deleteRecord(id);
    reload();
  }, [reload]);

  const addManualRecord = useCallback((record: PeriodRecord) => {
    addRecord(record);
    reload();
  }, [reload]);

  return {
    records,
    ongoing,
    fiqhStatus,
    stats,
    reload,
    startPeriod,
    endPeriod,
    removeRecord,
    addManualRecord,
    getPin,
    setPin,
  };
}
