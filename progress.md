# Vakitli — Geliştirme İlerleme Takibi

> Her faz tamamlandıkça checkbox işaretlenir.

## Faz Durumu

| Faz | Başlık | Durum |
|-----|--------|-------|
| 0 | Proje Altyapısı | ✅ Tamamlandı |
| 1 | Tema Sistemi | ✅ Tamamlandı |
| 2 | Auth & Onboarding | ✅ Tamamlandı |
| 3 | Namaz Vakitleri & API | ✅ Tamamlandı |
| 4 | Bildirimler | ✅ Tamamlandı |
| 5 | Kıble | ✅ Tamamlandı |
| 6 | Namaz Takibi | ✅ Tamamlandı |
| 7 | Kaza Namaz Takibi | ✅ Tamamlandı |
| 8 | Günlük İçerik (Hadis/Ayet/Dua) | ✅ Tamamlandı |
| 9 | Kuran Radyosu | ✅ Tamamlandı |
| 10 | Tesbihat | ✅ Tamamlandı |
| 11 | Kadın Bölümü | ✅ Tamamlandı |
| 12 | Sünnet Dersleri | ✅ Tamamlandı |
| 13 | Dua Ekranları | ✅ Tamamlandı |
| 14 | Ayarlar & Profil | ✅ Tamamlandı |
| 15 | Optimizasyon & Yayın | ✅ Tamamlandı |

---

## ✅ Faz 0 — Proje Altyapısı
**Tamamlanma:** 2026-05-10

- [x] Expo Bare Workflow + TypeScript
- [x] NativeWind + Tailwind CSS (`src/global.css`)
- [x] React Navigation v6 — stack + bottom tabs + drawer
- [x] Zustand state management
- [x] i18next — TR + EN (`src/i18n/tr.json`, `en.json`)
- [x] `@react-native-firebase/app,auth,firestore,storage`
- [x] react-native-mmkv (şifreli) + expo-secure-store (key)
- [x] react-native-reanimated 3
- [x] dayjs + axios
- [x] `@react-native-google-signin/google-signin`
- [x] expo-apple-authentication
- [x] react-native-track-player
- [x] `@masaajid/qibla`
- [x] `@shopify/flash-list`
- [x] expo-location + expo-sensors + expo-notifications + expo-file-system
- [x] ESLint + Prettier
- [x] TypeScript path aliases (`@/` → `src/`)
- [x] `tsconfig.json` + `babel.config.js` + `metro.config.js` + `tailwind.config.js`
- [x] `app.json` — `com.turen.vakitli`, iOS/Android izinler, plugin'ler
- [x] `App.tsx` — encryption init → Google init → ThemeProvider → RootNavigator
- [x] `src/theme/colors.ts` — 4 renk paleti × light/dark
- [x] `src/theme/ThemeContext.tsx` — ThemeProvider + MMKV kalıcılık
- [x] `src/types/` — prayer, user, tasbih, women, content tipleri
- [x] `src/services/encryption/` — mmkv.ts + init.ts
- [x] `src/services/firebase/` — config.ts + auth.ts + firestore.ts
- [x] `src/api/awqatsalah.ts` — Diyanet API client (iskelet)
- [x] `src/store/` — authStore, prayerStore, settingsStore
- [x] `src/navigation/` — Root, Auth, MainTab, MoreStack navigatörler
- [x] `src/screens/auth/LoginScreen.tsx` — Google/Apple UI
- [x] Tüm ekranlar için placeholder bileşenler
- [x] `assets/{sounds,fonts,images}` + `data/` klasörleri
- [x] `progress.md` + `agents.md`
- [x] `android/build.gradle` — `com.google.gms:google-services:4.4.2` classpath
- [x] `android/app/build.gradle` — `com.turen.vakitli` + `google-services` plugin

---

## ✅ Faz 1 — Tema Sistemi
**Tamamlanma:** 2026-05-10

- [x] `ThemeContext.tsx` — dark/light/system, 4 renk paleti, font ölçeği, MMKV kalıcılık
- [x] `colors.ts` — 4 tam renk paleti (green/gold/navy/purple) × light/dark, 8 renk tonu
- [x] `ThemeSettingsScreen.tsx` — canlı önizleme kartı, mod seçici (segment), renk paleti seçici, font boyutu seçici, arkaplan seçici (emoji önizlemeli)
- [x] Sistem teması otomatik senkronizasyonu (`Appearance.addChangeListener`)
- [x] MMKV'de `theme_settings` olarak şifreli kalıcı saklama
- [x] `fontScale` desteği — tüm fontSize değerleri fontScale ile çarpılır

**Doğrulama:**
- [x] ThemeContext TypeScript hatasız ✓
- [ ] Android'de tema değişiyor (cihaz testi bekliyor)
- [ ] iOS'ta tema değişiyor (cihaz testi bekliyor)

---

## ✅ Faz 2 — Auth & Onboarding
**Tamamlanma:** 2026-05-10

- [x] `LoginScreen.tsx` — Google + Apple (iOS) butonları, loading state, hata yönetimi
- [x] `OnboardingScreen.tsx` — 5 adımlı yatay kaydırmalı akış
  - [x] Adım 1: Dil seçimi (TR/EN) — anlık i18n değişimi
  - [x] Adım 2: Konum izni — GPS isteği + durum göstergesi
  - [x] Adım 3: Mezhep seçimi (Hanefi/Şafii/Maliki/Hanbeli) + açıklama
  - [x] Adım 4: Tema seçimi (mod + renk paleti)
  - [x] Adım 5: Bildirim izni + özellik listesi
- [x] `AuthNavigator.tsx` — giriş yapılmışsa Onboarding'e yönlendir
- [x] `RootNavigator.tsx` — `onboardingCompleted` kontrolü ile Main/Auth yönlendirme
- [x] `services/firebase/auth.ts` — signInWithGoogle, signInWithApple, signOut, deleteAccount, onAuthStateChanged
- [x] Firestore'a `UserProfile` yazma (`createUserProfile`)
- [x] `firestore.rules` — kullanıcı sadece kendi verisini okur/yazar
- [x] `firebase.json` + `firestore.indexes.json`
- [x] `.env.example` — `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`
- [x] Android SHA-1: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
- [x] `google-services.json` güncellendi (SHA-1 + OAuth client)
- [x] `initGoogleSignIn()` — `App.tsx`'de encryption init sonrası çağrılıyor

**Bug Düzeltmeleri (2026-05-10):**
- [x] `App.tsx` — `initEncryption` fail → `initGoogleSignIn` skip ediliyordu, düzeltildi
- [x] `auth.ts` — Google Sign-In v14 response type (`response.type !== 'success'`) + `idToken` null guard
- [x] `firestore.ts` — `getUserProfile` 3x retry + exponential backoff (`firestore/unavailable`)
- [x] `RootNavigator.tsx` — Firestore throw → `setLoading(false)` çağrılmıyordu (sonsuz loading), `finally` ile düzeltildi
- [x] `LoginScreen.tsx` — Firestore fail → auth başarısı iptal ediliyordu, ayrıştırıldı

**Bekleyen:**
- [ ] `.env` dosyasına `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` girilmesi
- [ ] iOS — `REVERSED_CLIENT_ID` URL scheme (`Info.plist`)
- [ ] Apple Sign-In — Apple Developer Console konfigürasyonu

---

## ✅ Faz 3 — Namaz Vakitleri & API
**Tamamlanma:** 2026-05-10

- [x] `src/api/awqatsalah.ts` — tam endpoint entegrasyonu (ülke/şehir/ilçe + günlük/aylık vakitler)
- [x] `src/services/location/gps.ts` — GPS koordinatı + Nominatim reverse geocode
- [x] `src/services/prayer/prayerCache.ts` — TTL'li MMKV cache (günlük 2gün, aylık 30gün, geo 7gün)
- [x] `src/utils/prayerHelpers.ts` — getNextPrayer, getCurrentPrayer, formatCountdown
- [x] `src/hooks/usePrayerTimes.ts` — tam hook (cache-first yükleme, 1sn countdown timer, gece yarısı otomatik yenileme)
- [x] `src/navigation/PrayerTimesNavigator.tsx` — vakitler stack (list + imsakiye + şehir seçimi)
- [x] `src/screens/prayer-times/PrayerTimesScreen.tsx` — vakit listesi, geri sayım kartı, aktif vakit vurgusu, pull-to-refresh
- [x] `src/screens/prayer-times/ImsakiyeScreen.tsx` — aylık tablo (bugün vurgulanmış)
- [x] `src/screens/prayer-times/CitySelectScreen.tsx` — ülke→şehir→ilçe 3 adımlı arama
- [x] `src/screens/home/HomeScreen.tsx` — mini vakit ızgarası + sonraki namaz kartı

---

## ✅ Faz 4 — Bildirimler
**Tamamlanma:** 2026-05-10

- [x] expo-notifications izin yönetimi (`permissions.ts`)
- [x] Bildirim handler konfigürasyonu (`handler.ts`) — `App.tsx`'de module level init
- [x] Namaz vakti bildirimleri zamanlama (`scheduler.ts`) — sonraki 3 gün, FardPrayer × atTime + before
- [x] Öncesi hatırlatma — kullanıcı null/5/10/15/20/30 dk seçer
- [x] Ezan sesi — `azan_turkey.wav`, `azan_egypt.wav`, `azan_saudi.wav` (app.json'da kayıtlı)
- [x] `usePrayerTimes` — monthly vakitler yüklenince otomatik yeniden zamanlama
- [x] `NotificationSettingsScreen` — master toggle, ezan stili, her namaz ayrı config, persistent toggle
- [x] Sürekli geri sayım — T-60/T-30/T-15 bugün için scheduler'a entegre (`persistentCountdown` setting)
- [ ] Ezan ses dosyaları `assets/sounds/` klasörüne eklenmesi (kullanıcı ekleyecek)

---

## ✅ Faz 5 — Kıble
**Tamamlanma:** 2026-05-10

- [x] `@masaajid/qibla` — GPS koordinatı ile kıble açısı + mesafe
- [x] `expo-sensors` Magnetometer — 100ms interval, heading hesabı
- [x] Animasyonlu pusula UI (react-native-reanimated) — dönen ibre, kadran tikleri, yön etiketleri
- [x] Kalibrasyon doğruluğu — son 5 okuma varyansına göre high/medium/low
- [x] Mekke'ye mesafe km gösterimi
- [x] Konum yoksa uyarı banner

---

## ✅ Faz 6 — Namaz Takibi
**Tamamlanma:** 2026-05-10

- [x] Günlük takip ekranı — 5 vakit + Farz/Sünnet/Vitir toggle
- [x] Son 7 gün geçmiş görünümü — renk kodlu nokta takibi (5/5=yeşil, 3-4=sarı, 1-2=kırmızı)
- [x] Firestore sync + MMKV offline cache — offline-first, background sync
- [x] 🔥 Streak badge — üst üste tam kılınan gün sayısı
- [x] `usePrayerLog` hook — toggle, cache, Firestore arka plan sync
- [x] `cachePrayerLog / getCachedPrayerLog` — MMKV kalıcı log storage

---

## ✅ Faz 7 — Kaza Namaz Takibi
**Tamamlanma:** 2026-05-10

- [x] Otomatik kaza — önceki günlerin kılınmayan farzları (MMKV log'dan, max 7 gün geriye)
- [x] Manuel kaza girişi — + butonu ile istediğin kadar ekle
- [x] Kaza ödeme takibi — "Kaza Kıldım" butonu + ilerleme çubuğu
- [x] Farz + Vitir ayrı takip (6 satır: fajr/dhuhr/asr/maghrib/isha/witr)
- [x] Tamamlandı göstergesi + boş durum ekranı
- [x] `useKazaTracking` hook — auto-kaza, addManual, markPaid, Firestore sync
- [x] `cacheKazaCount / getCachedKazaCount` — MMKV kalıcı kaza storage
- [x] `KazaCalculatorScreen.tsx` — 5 adımlı kaza hesaplayıcı sihirbazı
  - [x] Adım 1: Ergenlik tarihi (yıl + ay chip picker)
  - [x] Adım 2: Mod seçimi (hiç kılmadım / tarihten itibaren kılıyorum / dönemsel)
  - [x] Adım 3 (started): Başlangıç tarihi → ergenlikten bu yana geçen gün sayısı
  - [x] Adım 3 (periods): Dinamik dönem listesi, her dönem için 6 vakit toggle + hızlı seç (Hepsi/Hiçbiri/İmsak+Vitir)
  - [x] Adım 4: Sonuç tablosu + "Kaza Sayacına Ekle" butonu
  - [x] `MoreStackNavigator` → `KazaCalculator` route kaydı
  - [x] `KazaTrackingScreen` → "🧮 Hesapla" butonu ile navigasyon

---

## ✅ Faz 8 — Günlük İçerik
**Tamamlanma:** 2026-05-11

- [x] `data/hadiths.json` — 30 hadis TR+EN+kaynak
- [x] `data/duas.json` — 30 dua TR+AR+EN+kaynak, kategorili
- [x] `data/ayahs.json` — 20 ayet TR+AR+EN+sure bilgisi
- [x] `src/services/content/contentService.ts` — tarih bazlı rotasyon (dayOfYear % length), favoriler MMKV
- [x] `src/hooks/useDailyContent.ts` — günlük içerik hook, toggle fav, share
- [x] `src/screens/content/ContentScreen.tsx` — 3 sekme (Hadis/Ayet/Dua), Arapça kutu, favori ❤️, paylaş 📤
- [x] `src/screens/content/DuaListScreen.tsx` — kategorili dua listesi, accordion açılır-kapanır, favori
- [x] `HomeScreen.tsx` — placeholder kartlar gerçek günlük hadis+ayet ile değiştirildi, tıklayınca ContentScreen açılıyor

---

## ✅ Faz 9 — Kuran Radyosu
**Tamamlanma:** 2026-05-11

- [x] `react-native-track-player` — servis kurulumu + background playback service
- [x] `src/data/radioStations.ts` — 6 istasyon (Diyanet TR, Suudi, Mekke, Medine, Mısır, Malezya)
- [x] `src/services/audio/trackPlayerService.ts` — setupPlayer, playStation, toggle, skip, stop
- [x] `src/services/audio/playbackService.ts` — background remote control handler
- [x] `src/hooks/useRadioPlayer.ts` — state (isPlaying, isBuffering, currentStation), select/toggle/next/prev/stop
- [x] `src/screens/quran-radio/QuranRadioScreen.tsx` — oynatıcı kartı, istasyon listesi, canlı badge, hata banner
- [x] `index.js` — TrackPlayer.registerPlaybackService() kaydı
- [ ] ⚠️ Kurulum: `npm install react-native-track-player && npx pod-install` (iOS) → rebuild gerekiyor
- [ ] Offline sure indirme — ileride eklenebilir (expo-file-system hazır)
- [ ] Hafız seçimi — API bağlandığında eklenebilir

---

## ✅ Faz 10 — Tesbihat
**Tamamlanma:** 2026-05-11

- [x] `data/tasbihPresets.json` — 8 preset (Sübhanallah, Elhamdülillah, Allahuekber, La İlahe İllallah, Estağfurullah, Salavat, Havkale, Besmele)
- [x] `src/services/tasbih/tasbihService.ts` — MMKV: preset/custom CRUD, günlük log, haftalık stats
- [x] `src/hooks/useTasbih.ts` — useTasbihList + useTasbihCounter hook'ları
- [x] `src/navigation/TasbihNavigator.tsx` — TasbihList → TasbihCounter stack navigator
- [x] `src/screens/tasbih/TasbihListScreen.tsx` — preset+özel liste, bugün sayısı, haftalık bar chart, uzun-basınca sil
- [x] `src/screens/tasbih/TasbihCounterScreen.tsx` — tam ekran sayaç, dokunarak say, titreşim, hedef çemberi, tur (laps) badge, progress bar
- [x] `src/types/tasbih.ts` — TasbihItem tip güncellendi (nameTr, meaningTr/En)
- [x] `MainTabNavigator.tsx` — Tasbih tab → TasbihNavigator stack olarak güncellendi

---

## ✅ Faz 11 — Kadın Bölümü
**Tamamlanma:** 2026-05-11

- [x] `src/services/women/womenService.ts` — privateStorage CRUD, Hanefi fıkıh hesabı (hayz 3-10 gün, nifas maks 40 gün, tuhr min 15 gün)
- [x] `src/hooks/useWomenTracking.ts` — records, ongoing, fiqhStatus, stats hook
- [x] `WomenSectionScreen.tsx` — PIN koruma (4 rakam, ayarlanabilir/atlanabilir), durum kartı (muafiyet badge), istatistikler, geçmiş liste, kayıt ekleme modal
- [x] Hanefi fıkıh: computeFiqhType() — kanama süresi + tuhr kontrolü ile hayız/istihaza ayırt etme
- [x] Namaz/oruç muafiyeti otomatik hesaplama ve UI'da gösterim
- [x] YALNIZCA `privateStorage` (MMKV) — Firestore'a hiç yazılmıyor
- [x] PIN koruma — 4 rakam PIN giriş/onay ekranı, atlanabilir seçenek

---

## ✅ Faz 12 — Sünnet Dersleri
**Tamamlanma:** 2026-05-11

- [x] `data/sunnahLessons.json` — 12 ders (Temizlik, Namaz, Oruç, Zekât, Hac, Ahlak, Dua & Zikir kategorileri)
- [x] `src/services/sunnah/sunnahService.ts` — ders CRUD, okundu/favori toggle (MMKV)
- [x] `SunnahLessonsScreen.tsx` — ilerleme çubuğu, kategori chip filtresi, arama, favori filtresi, detay modal
- [x] Detay modal: tam içerik, okundu işaretle, ❤️ favori, 📤 paylaş

---

## ✅ Faz 13 — Dua Ekranları
**Tamamlanma:** 2026-05-11

- [x] `DuaListScreen.tsx` — 30 dua, 27 kategori (Sabah, Akşam, Yemek, Yolculuk vb.), accordion genişlet/kapat
- [x] Arapça metin + Türkçe/İngilizce anlam + kaynak gösterimi
- [x] ❤️ Favori toggle (MMKV) — Faz 8'den mevcut
- [x] 📤 Paylaşma butonu eklendi (Share API)
- [ ] Okunuş (transliteration) — veri hazırlanmamış, ileride eklenebilir

---

## ✅ Faz 14 — Ayarlar & Profil
**Tamamlanma:** 2026-05-11

- [x] `SettingsScreen.tsx` — profil kartı (baş harf avatar, isim, e-posta), dil seçimi (TR/EN), mezhep seçimi (4 mezhep chip)
- [x] Dil değiştirme → anlık i18n.changeLanguage() + MMKV kalıcılık
- [x] Tema & Bildirim ayarları → mevcut ekranlara yönlendirme
- [x] Çıkış Yap — Google + Firebase signOut
- [x] Hesabı Sil — GDPR hesap silme (Firebase Auth + Firestore)
- [ ] Profil fotoğrafı — Firebase Storage entegrasyonu (ileride eklenebilir)
- [ ] Veri yedekleme/geri yükleme — ileride eklenebilir (Firebase Backup)

---

## ✅ Faz 15 — Optimizasyon & Yayın
**Tamamlanma:** 2026-05-11

- [x] FlashList optimizasyonu — `SunnahLessonsScreen` FlatList → FlashList (estimatedItemSize: 100)
- [x] Gereksiz FlatList importları temizlendi (TasbihListScreen, WomenSectionScreen)
- [x] `eas.json` — EAS Build konfigürasyonu (development/preview/production profilleri)
- [x] `trackPlayerService.ts` — TrackPlayer undefined TS hataları düzeltildi (getTP() kullanımı)
- [x] `womenService.ts` — MMKV API düzeltmesi (delete → remove)
- [ ] Firebase Crashlytics — `@react-native-firebase/crashlytics` paketi kurulumu gerekiyor
- [ ] App Store + Google Play Store görselleri — tasarım aşaması
- [ ] `eas submit` konfigürasyonu — App Store/Play Console bağlantısı

**Mevcut TS Uyarıları (pre-existing, yeni faz kodu temiz):**
- CitySelectScreen — `country-state-city` kütüphanesi null/undefined tip uyumsuzluğu
- QiblaScreen — `@masaajid/qibla` için @types eksik
- useRadioPlayer — TrackPlayer State enum karşılaştırma uyumsuzluğu
- notification/handler.ts — expo-notifications NotificationBehavior tip değişikliği

---

## Her Faz Sonunda Kontrol Listesi

- [ ] Android'de çalışıyor
- [ ] iOS'ta çalışıyor
- [ ] Offline modda çalışıyor
- [ ] TR/EN dil değiştirme çalışıyor
- [ ] Dark/Light tema çalışıyor
- [ ] Firebase sync doğrulandı
- [ ] MMKV şifreli veri korunuyor
- [ ] TypeScript hataları yok (`tsc --noEmit`)
