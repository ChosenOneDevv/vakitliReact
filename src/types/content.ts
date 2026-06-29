export interface Hadith {
  id: string;
  textTr: string;
  textEn: string;
  source: string;
  narrator?: string;
  book?: string;
}

export interface Ayah {
  id: string;
  surah: number;
  ayah: number;
  surahNameTr: string;
  surahNameAr: string;
  arabicText: string;
  translationTr: string;
  translationEn: string;
}

export interface Dua {
  id: string;
  nameTr: string;
  nameEn: string;
  arabicText: string;
  transliterationTr: string;
  meaningTr: string;
  meaningEn: string;
  source: string;
  category: DuaCategory;
}

export type DuaCategory =
  | 'morning'
  | 'evening'
  | 'meal'
  | 'sleep'
  | 'travel'
  | 'quran'
  | 'prayer'
  | 'general';

export interface SunnahLesson {
  id: string;
  titleTr: string;
  titleEn: string;
  contentTr: string;
  contentEn: string;
  arabicText?: string;
  source: string;
  category: 'prayer' | 'daily' | 'worship' | 'ethics';
}

export interface Favorite {
  id: string;
  type: 'hadith' | 'dua' | 'ayah';
  contentId: string;
  savedAt: number;
}
