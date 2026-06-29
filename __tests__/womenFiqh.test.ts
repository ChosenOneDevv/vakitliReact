// Tests for Hanafi fiqh logic in computeFiqhType.
// computeFiqhType is pure when called with explicit args — no MMKV dependency.

// Mock privateStorage so the module can be imported without MMKV native module.
jest.mock('../src/services/encryption/mmkv', () => ({
  privateStorage: {
    getString: jest.fn(() => null),
    set: jest.fn(),
    remove: jest.fn(),
  },
}));

import { computeFiqhType } from '../src/services/women/womenService';
import type { PeriodRecord } from '../src/types/women';

function makeRecord(
  type: PeriodRecord['type'],
  startDate: string,
  endDate: string | null,
): PeriodRecord {
  return { id: 'test', type, startDate, endDate };
}

describe('computeFiqhType — Hanafi hayz rules', () => {
  it('returns hayz for a valid 5-day period with sufficient tuhr', () => {
    const prev = makeRecord('hayz', '2024-01-01', '2024-01-06'); // ends Jan 6
    const curr = makeRecord('hayz', '2024-02-01', '2024-02-06'); // starts Feb 1 = 26 days tuhr
    expect(computeFiqhType(curr, prev)).toBe('hayz');
  });

  it('returns istihadha when duration is below 3 days (HAYZ_MIN)', () => {
    const curr = makeRecord('hayz', '2024-01-01', '2024-01-02'); // 2 days
    expect(computeFiqhType(curr)).toBe('istihadha');
  });

  it('returns istihadha when duration exceeds 10 days (HAYZ_MAX)', () => {
    const curr = makeRecord('hayz', '2024-01-01', '2024-01-12'); // 12 days
    expect(computeFiqhType(curr)).toBe('istihadha');
  });

  it('returns istihadha when tuhr is below 15 days (TUHR_MIN)', () => {
    const prev = makeRecord('hayz', '2024-01-01', '2024-01-06');
    const curr = makeRecord('hayz', '2024-01-15', '2024-01-20'); // only 9 days tuhr
    expect(computeFiqhType(curr, prev)).toBe('istihadha');
  });

  it('returns hayz without previous record (first period)', () => {
    const curr = makeRecord('hayz', '2024-01-01', '2024-01-07'); // 7 days
    expect(computeFiqhType(curr)).toBe('hayz');
  });

  it('returns declared type for ongoing record (no endDate)', () => {
    const ongoing = makeRecord('hayz', '2024-01-01', null);
    expect(computeFiqhType(ongoing)).toBe('hayz');
  });
});

describe('computeFiqhType — nifas rules', () => {
  it('returns nifas for period within 40 days', () => {
    const record = makeRecord('nifas', '2024-01-01', '2024-01-30'); // 30 days
    expect(computeFiqhType(record)).toBe('nifas');
  });

  it('returns istihadha for nifas exceeding 40 days', () => {
    const record = makeRecord('nifas', '2024-01-01', '2024-02-15'); // 46 days
    expect(computeFiqhType(record)).toBe('istihadha');
  });

  it('returns nifas for exactly 40 days', () => {
    const record = makeRecord('nifas', '2024-01-01', '2024-02-09'); // 40 days
    expect(computeFiqhType(record)).toBe('nifas');
  });
});
