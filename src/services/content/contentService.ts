import dayjs from 'dayjs';
import dayOfYear from 'dayjs/plugin/dayOfYear';
import { storage } from '@/services/encryption/mmkv';

dayjs.extend(dayOfYear);

import hadiths from '../../../data/hadiths.json';
import ayahs from '../../../data/ayahs.json';
import duas from '../../../data/duas.json';

export interface Hadith {
  id: number;
  tr: string;
  en: string;
  source: string;
}

export interface Ayah {
  id: number;
  surahAr: string;
  surahTr: string;
  surahEn: string;
  verse: string;
  ar: string;
  tr: string;
  en: string;
}

export interface Dua {
  id: number;
  categoryTr: string;
  categoryEn: string;
  titleTr: string;
  titleEn: string;
  ar: string;
  tr: string;
  en: string;
  source: string;
}

const KEY_FAV_HADITHS = 'fav_hadiths';
const KEY_FAV_AYAHS = 'fav_ayahs';
const KEY_FAV_DUAS = 'fav_duas';

function todayIndex(len: number): number {
  return dayjs().dayOfYear() % len;
}

export function getDailyHadith(): Hadith {
  return (hadiths as Hadith[])[todayIndex(hadiths.length)];
}

export function getDailyAyah(): Ayah {
  return (ayahs as Ayah[])[todayIndex(ayahs.length)];
}

export function getDailyDua(): Dua {
  return (duas as Dua[])[todayIndex(duas.length)];
}

export function getAllHadiths(): Hadith[] {
  return hadiths as Hadith[];
}

export function getAllAyahs(): Ayah[] {
  return ayahs as Ayah[];
}

export function getAllDuas(): Dua[] {
  return duas as Dua[];
}

export function getDuasByCategory(): Record<string, Dua[]> {
  const all = duas as Dua[];
  return all.reduce<Record<string, Dua[]>>((acc, dua) => {
    const cat = dua.categoryTr;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(dua);
    return acc;
  }, {});
}

// ── Favorites ──────────────────────────────────────────────────────────────

function readIds(key: string): number[] {
  try {
    const raw = storage.getString(key);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function writeIds(key: string, ids: number[]): void {
  storage.set(key, JSON.stringify(ids));
}

export function getFavoriteHadiths(): Hadith[] {
  const ids = readIds(KEY_FAV_HADITHS);
  return (hadiths as Hadith[]).filter(h => ids.includes(h.id));
}

export function toggleFavoriteHadith(id: number): boolean {
  const ids = readIds(KEY_FAV_HADITHS);
  const exists = ids.includes(id);
  writeIds(KEY_FAV_HADITHS, exists ? ids.filter(i => i !== id) : [...ids, id]);
  return !exists;
}

export function isFavoriteHadith(id: number): boolean {
  return readIds(KEY_FAV_HADITHS).includes(id);
}

export function getFavoriteAyahs(): Ayah[] {
  const ids = readIds(KEY_FAV_AYAHS);
  return (ayahs as Ayah[]).filter(a => ids.includes(a.id));
}

export function toggleFavoriteAyah(id: number): boolean {
  const ids = readIds(KEY_FAV_AYAHS);
  const exists = ids.includes(id);
  writeIds(KEY_FAV_AYAHS, exists ? ids.filter(i => i !== id) : [...ids, id]);
  return !exists;
}

export function isFavoriteAyah(id: number): boolean {
  return readIds(KEY_FAV_AYAHS).includes(id);
}

export function getFavoriteDuas(): Dua[] {
  const ids = readIds(KEY_FAV_DUAS);
  return (duas as Dua[]).filter(d => ids.includes(d.id));
}

export function toggleFavoriteDua(id: number): boolean {
  const ids = readIds(KEY_FAV_DUAS);
  const exists = ids.includes(id);
  writeIds(KEY_FAV_DUAS, exists ? ids.filter(i => i !== id) : [...ids, id]);
  return !exists;
}

export function isFavoriteDua(id: number): boolean {
  return readIds(KEY_FAV_DUAS).includes(id);
}
