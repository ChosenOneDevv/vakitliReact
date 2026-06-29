# Vakitli — Sistem Mimarisi

## Genel Bakış

React Native (Expo Bare Workflow) namaz uygulaması. Firebase backend, Diyanet resmi API, şifreli lokal depo, çevrimdışı öncelikli mimari.

---

## Tech Stack

| Katman | Teknoloji |
|--------|-----------|
| Framework | Expo Bare Workflow + TypeScript |
| UI | React Native + NativeWind (Tailwind CSS) |
| Navigation | React Navigation v6 |
| State | Zustand |
| Remote DB | Firebase Firestore |
| Auth | Firebase Auth (Google + Apple) |
| Local DB | react-native-mmkv (şifreli) |
| Encryption Key | expo-secure-store (Keychain/Keystore) |
| Prayer API | awqatsalah.diyanet.gov.tr |
| Qibla | @masaajid/qibla + expo-sensors |
| Notifications | expo-notifications + notifee |
| Audio | react-native-track-player |
| Location | expo-location |
| Animation | react-native-reanimated 3 |
| i18n | i18next (TR + EN) |
| HTTP | axios |
| Date | dayjs |

---

## Servisler

### `src/services/encryption/`
- `init.ts` — Uygulama açılışında SecureStore'dan MMKV şifreleme anahtarını yükler/oluşturur
- `mmkv.ts` — İki MMKV örneği: `storage` (genel) ve `privateStorage` (kadın bölümü — asla Firebase'e yazılmaz)

### `src/services/firebase/`
- `config.ts` — Native config dosyaları ile init (google-services.json / GoogleService-Info.plist)
- `auth.ts` — Google/Apple giriş, çıkış, hesap silme
- `firestore.ts` — Kullanıcı profili, namaz logları, kaza takibi, favoriler CRUD

### `src/services/notifications/`
- `scheduler.ts` — Namaz bildirimleri zamanlama (her namaz için özelleştirilebilir)
- `persistent.ts` — Sürekli geri sayım bildirimi (Android foreground service)

### `src/services/audio/`
- `trackPlayer.ts` — react-native-track-player sarmalayıcı (canlı radyo + sure çalma)

### `src/services/location/`
- `gps.ts` — GPS koordinatı → Diyanet şehir/ilçe eşleştirme

### `src/api/`
- `awqatsalah.ts` — Diyanet resmi namaz vakitleri API client
  - `getCountries()`, `getCities()`, `getDistricts()`
  - `getDailyPrayerTimes(districtId)` — günlük vakitler
  - `getMonthlyPrayerTimes(districtId)` — imsakiye için aylık vakitler
- `quran.ts` — Quran.com API / CDN (sure/ayet ses dosyaları)

---

## State Yönetimi (Zustand)

| Store | İçerik |
|-------|--------|
| `authStore` | Firebase kullanıcısı, profil, loading durumu |
| `prayerStore` | Günlük/aylık vakitler, bugünkü log, kaza sayısı, konum |
| `settingsStore` | Mezhep, dil, bildirim ayarları (MMKV'ye kalıcı) |
| `tasbihStore` | Tesbihat listesi, günlük loglar, istatistik |
| `womenStore` | Dönem kayıtları (YALNIZCA privateStorage) |

---

## Veri Katmanları

```
Firebase Firestore (bulut, şifreli kurallar)
    ↕ sync (online)
react-native-mmkv (lokal, şifreli)
    ↕ okuma
Zustand Store (bellek içi)
    ↕ render
React Native UI
```

**Offline strateji:** İlk önce MMKV'den oku → Firebase'e yaz → MMKV güncelle. Offline iken sadece MMKV.

---

## Firebase Firestore Koleksiyon Yapısı

```
/users/{uid}
  displayName, email, photoURL, language, madhab,
  location { city, country, lat, lon },
  theme { mode, palette, fontSize, backgroundImage },
  notifications { ... },
  onboardingCompleted, createdAt

/users/{uid}/prayerLogs/{YYYY-MM-DD}
  fajr { fard, sunnah }
  dhuhr { fard, sunnah }
  asr { fard }
  maghrib { fard, sunnah }
  isha { fard, witr }

/users/{uid}/kazaTracking/summary
  fajr { total, paid }, dhuhr { total, paid },
  asr { total, paid }, maghrib { total, paid },
  isha { total, paid }, witr { total, paid }

/users/{uid}/tasbih/custom/{id}
  name, arabicText, targetCount, totalCount, logs[]

/users/{uid}/favorites/{id}
  type, contentId, savedAt

/content/hadiths/{id}    # Admin yönetimli
/content/duas/{id}
/content/ayahs/{id}
/content/sunnahLessons/{id}
```

**Firestore Security Rules:** `request.auth.uid == userId` — kullanıcı sadece kendi verisini okuyup yazabilir.

---

## Bildirim Sistemi Mimarisi

```
Uygulama başlangıcı
  → Bugünkü namaz vakitleri MMKV'den al
  → expo-notifications ile tüm bildirimleri yeniden zamanla
    → Her namaz için: vakitte bildirim + öncesi hatırlatma
    → Ezan sesi: notification sound dosyası
  → notifee ile persistent countdown başlat (Android foreground)
    → Her dakika güncellenir
    → Kullanıcı toggle ile kapatabilir
```

**Ezan sesleri:** `assets/sounds/` dizininde `.wav` formatında:
- `azan_turkey.wav` — Türkiye standart
- `azan_egypt.wav` — Mısır
- `azan_saudi.wav` — Suudi Arabistan

---

## Audio Servisi Mimarisi (Kuran Radyosu)

```
react-native-track-player
  ├── Canlı yayın: URL stream → Track olarak ekle → play()
  ├── Sure çalma: Quran.com CDN URL → Track → play()
  └── Offline: expo-file-system'de kayıtlı dosya → local URI → play()

Arka plan çalma: Track Player otomatik handle eder
Bildirim kontrolleri: Track Player notification yerleşik
```

---

## Şifreleme Mimarisi

```
Uygulama ilk açılış:
  expo-secure-store.getItemAsync('vakitli_mmkv_key')
  → Yoksa: 32-byte random key üret → SecureStore'a kaydet
  → MMKV instance'larına key ver

Şifreli veriler (MMKV - storage):
  - Tema tercihleri
  - Uygulama ayarları (mezhep, dil, bildirimler)
  - Namaz vakitleri cache
  - Namaz logları cache

Özel şifreli veriler (MMKV - privateStorage):
  - Kadın bölümü — dönem kayıtları
  - ASLA Firebase'e yazılmaz
  - Cihaz temizlenince veya uygulama silinince kaybolur
```

---

## i18n Mimarisi

Dil dosyaları: `src/i18n/tr.json` + `en.json`

Dil değiştirme:
```ts
i18n.changeLanguage('en');
settingsStore.setLanguage('en');
// Tüm useTranslation() hook'ları otomatik güncellenir
```

---

## Kadın Bölümü Fıkıh Algoritması (Hanefi)

```
Hanefi kuralları:
  Hayız: min 3 gün, max 10 gün
  Nifas: max 40 gün
  İki hayız arası: min 15 gün temizlik

Hesaplama:
  startDate + duration → hayız veya istihaza kararı
  duration < 3 gün → istihaza (namaz farz)
  duration > 10 gün → istihaza (alışkın süreye dön)
  3-10 gün arası → hayız (namaz + oruç muaf)
  Nifas: doğumdan sonra max 40 gün

Kaza gerektiren oruçlar:
  Hayız/nifas dönemindeki tüm Ramazan günleri kaza edilecek
  (Namaz kaza edilmez — hayız/nifas dönemindeki namazlar düşer)
```

---

## Navigation Yapısı

```
RootNavigator (Stack)
├── AuthNavigator (Stack)
│   ├── LoginScreen
│   └── OnboardingScreen
└── MainTabNavigator (Bottom Tabs)
    ├── HomeScreen
    ├── PrayerTimesScreen
    ├── QiblaScreen
    ├── TasbihListScreen
    └── MoreStackNavigator (Stack)
        ├── MoreMenuScreen
        ├── PrayerTrackingScreen
        ├── KazaTrackingScreen
        ├── QuranRadioScreen
        ├── WomenSectionScreen
        ├── SunnahLessonsScreen
        ├── DuaListScreen
        ├── ContentScreen
        ├── SettingsScreen
        ├── ThemeSettingsScreen
        └── NotificationSettingsScreen
```

---

## Proje Klasör Yapısı

```
vakitliReact/
├── android/                    # Android native
├── ios/                        # iOS native
├── assets/
│   ├── sounds/                 # Ezan WAV dosyaları
│   ├── fonts/
│   └── images/
├── data/
│   ├── hadiths.json            # 365+ hadis (TR+EN)
│   ├── duas.json               # Dualar (TR+AR+EN)
│   ├── ayahs.json              # Günlük ayetler
│   └── sunnah-lessons.json     # Sünnet dersleri
├── src/
│   ├── api/                    # HTTP istemcileri
│   ├── components/             # Paylaşılan UI bileşenleri
│   ├── navigation/             # Navigator dosyaları
│   ├── screens/                # Ekran bileşenleri
│   ├── services/               # Firebase, bildirimler, ses, konum
│   ├── store/                  # Zustand store'ları
│   ├── hooks/                  # Custom React hook'ları
│   ├── i18n/                   # Dil dosyaları
│   ├── theme/                  # Renk paletleri, ThemeContext
│   ├── types/                  # TypeScript arayüzleri
│   ├── utils/                  # Yardımcı fonksiyonlar
│   └── global.css              # Tailwind direktifleri
├── App.tsx                     # Giriş noktası
├── index.js                    # Expo registerRootComponent
├── app.json                    # Expo konfigürasyonu
├── babel.config.js
├── metro.config.js
├── tailwind.config.js
├── tsconfig.json
├── progress.md                 # Bu reponun ilerleme takibi
└── agents.md                   # Bu dosya — mimari dokümantasyon
```
