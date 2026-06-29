import dayjs from 'dayjs';
import { privateStorage } from '@/services/encryption/mmkv';
import type { PeriodRecord, BleedingType, FiqhStatus } from '@/types/women';

const KEY_RECORDS = 'women_records';
const KEY_PIN = 'women_pin';
const MADHAB = 'hanafi';

// Hanafi rules
const HAYZ_MIN = 3;
const HAYZ_MAX = 10;
const NIFAS_MAX = 40;
const TUHR_MIN = 15; // minimum purity days between two hayz

export function getPin(): string | null {
  return privateStorage.getString(KEY_PIN) ?? null;
}

export function setPin(pin: string | null): void {
  if (pin) privateStorage.set(KEY_PIN, pin);
  else privateStorage.remove(KEY_PIN);
}

export function getRecords(): PeriodRecord[] {
  try {
    const raw = privateStorage.getString(KEY_RECORDS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecords(records: PeriodRecord[]): void {
  privateStorage.set(KEY_RECORDS, JSON.stringify(records));
}

export function addRecord(record: PeriodRecord): void {
  const records = getRecords();
  records.unshift(record);
  records.sort((a, b) => b.startDate.localeCompare(a.startDate));
  saveRecords(records);
}

export function updateRecord(updated: PeriodRecord): void {
  const records = getRecords().map(r => r.id === updated.id ? updated : r);
  saveRecords(records);
}

export function deleteRecord(id: string): void {
  saveRecords(getRecords().filter(r => r.id !== id));
}

export function getOngoingRecord(): PeriodRecord | null {
  return getRecords().find(r => r.endDate === null) ?? null;
}

function daysBetween(a: string, b: string): number {
  return Math.abs(dayjs(b).diff(dayjs(a), 'day'));
}

export function computeFiqhType(record: PeriodRecord, prevHayzRecord?: PeriodRecord): BleedingType {
  if (!record.endDate) return record.type; // ongoing — user declared type

  const days = daysBetween(record.startDate, record.endDate) + 1;

  if (record.type === 'nifas') {
    return days <= NIFAS_MAX ? 'nifas' : 'istihadha';
  }

  if (record.type === 'hayz') {
    if (days < HAYZ_MIN || days > HAYZ_MAX) return 'istihadha';

    // Check tuhr from previous hayz
    if (prevHayzRecord?.endDate) {
      const tuhr = daysBetween(prevHayzRecord.endDate, record.startDate);
      if (tuhr < TUHR_MIN) return 'istihadha';
    }

    return 'hayz';
  }

  return 'istihadha';
}

export function getFiqhStatus(): FiqhStatus {
  const records = getRecords();
  const today = dayjs().format('YYYY-MM-DD');

  // Check if any active record covers today
  const active = records.find(r => {
    if (!r.endDate) return dayjs(r.startDate).isBefore(dayjs(today).add(1, 'day'));
    return r.startDate <= today && r.endDate >= today;
  });

  if (!active) {
    return {
      isExemptFromPrayer: false,
      isExemptFromFasting: false,
      currentType: null,
      fastingMakeupRequired: 0,
    };
  }

  const prevHayz = records.find(r => r.type === 'hayz' && r.id !== active.id && r.endDate);
  const computedType = computeFiqhType(active, prevHayz);

  const isExempt = computedType === 'hayz' || computedType === 'nifas';

  return {
    isExemptFromPrayer: isExempt,
    isExemptFromFasting: isExempt,
    currentType: computedType,
    fastingMakeupRequired: 0, // computed separately if needed
  };
}

export function getStats(): { total: number; avgLength: number; avgCycle: number } {
  const finished = getRecords().filter(r => r.type === 'hayz' && r.endDate);
  if (!finished.length) return { total: 0, avgLength: 0, avgCycle: 0 };

  const lengths = finished.map(r => daysBetween(r.startDate, r.endDate!) + 1);
  const avgLength = Math.round(lengths.reduce((s, n) => s + n, 0) / lengths.length);

  let avgCycle = 0;
  if (finished.length >= 2) {
    const sorted = [...finished].sort((a, b) => a.startDate.localeCompare(b.startDate));
    const cycles: number[] = [];
    for (let i = 1; i < sorted.length; i++) {
      cycles.push(daysBetween(sorted[i - 1].startDate, sorted[i].startDate));
    }
    avgCycle = Math.round(cycles.reduce((s, n) => s + n, 0) / cycles.length);
  }

  return { total: finished.length, avgLength, avgCycle };
}
