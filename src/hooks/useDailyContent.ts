import { useState, useCallback } from 'react';
import { Share } from 'react-native';
import {
  getDailyHadith, getDailyAyah, getDailyDua,
  toggleFavoriteHadith, toggleFavoriteAyah, toggleFavoriteDua,
  isFavoriteHadith, isFavoriteAyah, isFavoriteDua,
  Hadith, Ayah, Dua,
} from '@/services/content/contentService';

export function useDailyContent() {
  const hadith = getDailyHadith();
  const ayah = getDailyAyah();
  const dua = getDailyDua();

  const [favHadith, setFavHadith] = useState(() => isFavoriteHadith(hadith.id));
  const [favAyah, setFavAyah] = useState(() => isFavoriteAyah(ayah.id));
  const [favDua, setFavDua] = useState(() => isFavoriteDua(dua.id));

  const toggleHadithFav = useCallback(() => {
    const next = toggleFavoriteHadith(hadith.id);
    setFavHadith(next);
  }, [hadith.id]);

  const toggleAyahFav = useCallback(() => {
    const next = toggleFavoriteAyah(ayah.id);
    setFavAyah(next);
  }, [ayah.id]);

  const toggleDuaFav = useCallback(() => {
    const next = toggleFavoriteDua(dua.id);
    setFavDua(next);
  }, [dua.id]);

  const shareHadith = useCallback((lang: 'tr' | 'en') => {
    const text = lang === 'tr'
      ? `${hadith.tr}\n\n— ${hadith.source}\n\nVakitli uygulamasından`
      : `${hadith.en}\n\n— ${hadith.source}\n\nFrom Vakitli app`;
    Share.share({ message: text });
  }, [hadith, ]);

  const shareAyah = useCallback((lang: 'tr' | 'en') => {
    const surah = lang === 'tr' ? ayah.surahTr : ayah.surahEn;
    const text = lang === 'tr'
      ? `${ayah.ar}\n\n${ayah.tr}\n\n— ${surah} ${ayah.verse}\n\nVakitli uygulamasından`
      : `${ayah.ar}\n\n${ayah.en}\n\n— ${surah} ${ayah.verse}\n\nFrom Vakitli app`;
    Share.share({ message: text });
  }, [ayah]);

  const shareDua = useCallback((lang: 'tr' | 'en') => {
    const title = lang === 'tr' ? dua.titleTr : dua.titleEn;
    const text = lang === 'tr'
      ? `${title}\n\n${dua.ar}\n\n${dua.tr}\n\n— ${dua.source}\n\nVakitli uygulamasından`
      : `${title}\n\n${dua.ar}\n\n${dua.en}\n\n— ${dua.source}\n\nFrom Vakitli app`;
    Share.share({ message: text });
  }, [dua]);

  return {
    hadith, ayah, dua,
    favHadith, favAyah, favDua,
    toggleHadithFav, toggleAyahFav, toggleDuaFav,
    shareHadith, shareAyah, shareDua,
  };
}

export function useItemFavorite(type: 'hadith' | 'ayah' | 'dua', id: number) {
  const checkFn = type === 'hadith' ? isFavoriteHadith : type === 'ayah' ? isFavoriteAyah : isFavoriteDua;
  const toggleFn = type === 'hadith' ? toggleFavoriteHadith : type === 'ayah' ? toggleFavoriteAyah : toggleFavoriteDua;

  const [fav, setFav] = useState(() => checkFn(id));

  const toggle = useCallback(() => {
    const next = toggleFn(id);
    setFav(next);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  return { fav, toggle };
}
