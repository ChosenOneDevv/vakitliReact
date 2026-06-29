import { storage } from '@/services/encryption/mmkv';
import LESSONS_DATA from '@/../data/sunnahLessons.json';

export interface SunnahLesson {
  id: string;
  categoryTr: string;
  categoryEn: string;
  titleTr: string;
  titleEn: string;
  summaryTr: string;
  summaryEn: string;
  contentTr: string;
  contentEn: string;
  source: string;
}

const KEY_READ = 'sunnah_read';
const KEY_FAVORITES = 'sunnah_favorites';

export function getLessons(): SunnahLesson[] {
  return LESSONS_DATA as SunnahLesson[];
}

export function getCategories(): string[] {
  return [...new Set(getLessons().map(l => l.categoryTr))];
}

export function getLessonsByCategory(category: string): SunnahLesson[] {
  return getLessons().filter(l => l.categoryTr === category);
}

function getSet(key: string): Set<string> {
  try {
    const raw = storage.getString(key);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function saveSet(key: string, s: Set<string>): void {
  storage.set(key, JSON.stringify([...s]));
}

export function isRead(id: string): boolean {
  return getSet(KEY_READ).has(id);
}

export function toggleRead(id: string): boolean {
  const s = getSet(KEY_READ);
  if (s.has(id)) s.delete(id); else s.add(id);
  saveSet(KEY_READ, s);
  return s.has(id);
}

export function isFavorite(id: string): boolean {
  return getSet(KEY_FAVORITES).has(id);
}

export function toggleFavorite(id: string): boolean {
  const s = getSet(KEY_FAVORITES);
  if (s.has(id)) s.delete(id); else s.add(id);
  saveSet(KEY_FAVORITES, s);
  return s.has(id);
}

export function getReadIds(): Set<string> {
  return getSet(KEY_READ);
}

export function getFavoriteIds(): Set<string> {
  return getSet(KEY_FAVORITES);
}
