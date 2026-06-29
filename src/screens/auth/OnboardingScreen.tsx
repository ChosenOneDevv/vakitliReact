import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import i18n, { SupportedLanguage } from '@/i18n';
import { useTheme } from '@/theme/ThemeContext';
import { ColorPalette, ThemeMode } from '@/theme/colors';
import { Madhab } from '@/types/prayer';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import { createUserProfile } from '@/services/firebase/firestore';
import { UserProfile } from '@/types/user';

const { width } = Dimensions.get('window');
const TOTAL_STEPS = 5;

const PALETTES: Array<{ key: ColorPalette; color: string; emoji: string }> = [
  { key: 'green', color: '#16a34a', emoji: '🌿' },
  { key: 'gold', color: '#b45309', emoji: '✨' },
  { key: 'navy', color: '#1e3a8a', emoji: '🌊' },
  { key: 'purple', color: '#7c3aed', emoji: '💜' },
];

const MADHABS: Array<{ key: Madhab; labelKey: string; desc: string }> = [
  { key: 'hanafi', labelKey: 'madhabs.hanafi', desc: 'Türkiye Diyanet standardı' },
  { key: 'shafi', labelKey: 'madhabs.shafi', desc: 'Güneydoğu Asya, Doğu Afrika' },
  { key: 'maliki', labelKey: 'madhabs.maliki', desc: 'Kuzey Afrika, Batı Afrika' },
  { key: 'hanbali', labelKey: 'madhabs.hanbali', desc: 'Suudi Arabistan, Körfez' },
];

export default function OnboardingScreen() {
  const { colors, settings, updateTheme } = useTheme();
  const { t } = useTranslation();
  const { user, setProfile } = useAuthStore();
  const { madhab, language, setMadhab, setLanguage } = useSettingsStore();

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationGranted, setLocationGranted] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  function goNext() {
    if (step < TOTAL_STEPS - 1) {
      setStep(s => s + 1);
      scrollRef.current?.scrollTo({ x: (step + 1) * width, animated: true });
    } else {
      finishOnboarding();
    }
  }

  function goBack() {
    if (step > 0) {
      setStep(s => s - 1);
      scrollRef.current?.scrollTo({ x: (step - 1) * width, animated: true });
    }
  }

  async function requestLocation() {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationGranted(status === 'granted');
    } finally {
      setLocationLoading(false);
    }
  }

  async function requestNotifications() {
    await Notifications.requestPermissionsAsync();
    finishOnboarding();
  }

  async function finishOnboarding() {
    if (!user) return;
    setSaving(true);
    try {
      const profile: UserProfile = {
        uid: user.uid,
        displayName: user.displayName ?? '',
        email: user.email ?? '',
        photoURL: user.photoURL ?? null,
        language,
        madhab,
        location: { city: '', country: '', latitude: 0, longitude: 0 },
        theme: settings,
        notifications: {
          enabled: true,
          fajr: { atTime: true, beforeMinutes: 15, azanSound: true },
          dhuhr: { atTime: true, beforeMinutes: 10, azanSound: true },
          asr: { atTime: true, beforeMinutes: 10, azanSound: true },
          maghrib: { atTime: true, beforeMinutes: 10, azanSound: true },
          isha: { atTime: true, beforeMinutes: 10, azanSound: true },
          azanStyle: 'turkey',
          persistentCountdown: true,
        },
        onboardingCompleted: true,
        createdAt: Date.now(),
      };
      await createUserProfile(profile);
      setProfile(profile);
    } catch (e: any) {
      Alert.alert('Hata', e.message);
      setSaving(false);
    }
  }

  const steps = [
    <StepLanguage key="lang" colors={colors} t={t} language={language} setLanguage={setLanguage} />,
    <StepLocation key="loc" colors={colors} t={t} loading={locationLoading} granted={locationGranted} onRequest={requestLocation} />,
    <StepMadhab key="madhab" colors={colors} t={t} madhab={madhab} setMadhab={setMadhab} />,
    <StepTheme key="theme" colors={colors} t={t} settings={settings} updateTheme={updateTheme} />,
    <StepNotifications key="notif" colors={colors} t={t} />,
  ];

  const stepTitles = [
    t('onboarding.step1.title'),
    t('onboarding.step2.title'),
    t('onboarding.step3.title'),
    t('onboarding.step4.title'),
    t('onboarding.step5.title'),
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Progress bar */}
      <View style={styles.progressContainer}>
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <View
            key={i}
            style={[styles.progressDot, {
              backgroundColor: i <= step ? colors.primary : colors.border,
              flex: 1,
            }]}
          />
        ))}
      </View>

      {/* Title */}
      <Text style={[styles.stepTitle, { color: colors.text }]}>{stepTitles[step]}</Text>

      {/* Steps (horizontal scroll locked) */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={{ flex: 1 }}
      >
        {steps}
      </ScrollView>

      {/* Nav buttons */}
      <View style={[styles.navRow, { borderTopColor: colors.border }]}>
        {step > 0 ? (
          <TouchableOpacity style={[styles.backBtn, { borderColor: colors.border }]} onPress={goBack}>
            <Text style={[styles.backBtnText, { color: colors.textMuted }]}>{t('common.back')}</Text>
          </TouchableOpacity>
        ) : <View style={{ flex: 1 }} />}

        {step === TOTAL_STEPS - 1 ? (
          <View style={styles.notifButtons}>
            <TouchableOpacity
              style={[styles.nextBtn, { backgroundColor: colors.primary }]}
              onPress={requestNotifications}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.nextBtnText}>{t('onboarding.step5.allow')}</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => !saving && finishOnboarding()} disabled={saving}>
              <Text style={[styles.skipText, { color: colors.textMuted }]}>{t('onboarding.step5.skip')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.nextBtn, { backgroundColor: colors.primary }]}
            onPress={goNext}
          >
            <Text style={styles.nextBtnText}>{t('common.next')}</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

// ── Step 1: Dil ────────────────────────────────────────────────────────────
function StepLanguage({ colors, t, language, setLanguage }: any) {
  function select(lang: SupportedLanguage) {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  }
  return (
    <View style={[styles.stepWrap, { width }]}>
      {[{ key: 'tr', label: 'Türkçe', flag: '🇹🇷' }, { key: 'en', label: 'English', flag: '🇬🇧' }].map(l => (
        <TouchableOpacity
          key={l.key}
          style={[styles.choiceCard, {
            backgroundColor: colors.surface,
            borderColor: language === l.key ? colors.primary : colors.border,
            borderWidth: language === l.key ? 2 : 1,
          }]}
          onPress={() => select(l.key as SupportedLanguage)}
        >
          <Text style={{ fontSize: 36 }}>{l.flag}</Text>
          <Text style={[styles.choiceLabel, { color: colors.text }]}>{l.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ── Step 2: Konum ──────────────────────────────────────────────────────────
function StepLocation({ colors, t, loading, granted, onRequest }: any) {
  return (
    <View style={[styles.stepWrap, { width, justifyContent: 'center' }]}>
      <Text style={{ fontSize: 64, textAlign: 'center', marginBottom: 16 }}>📍</Text>
      <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>
        {t('onboarding.step2.subtitle')}
      </Text>
      {granted ? (
        <View style={[styles.grantedBadge, { backgroundColor: colors.primary + '22' }]}>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>✓ Konum İzni Verildi</Text>
        </View>
      ) : (
        <TouchableOpacity
          style={[styles.locationBtn, { backgroundColor: colors.primary }]}
          onPress={onRequest}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : (
            <Text style={styles.nextBtnText}>{t('onboarding.step2.useGps')}</Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

// ── Step 3: Mezhep ─────────────────────────────────────────────────────────
function StepMadhab({ colors, t, madhab, setMadhab }: any) {
  return (
    <View style={[styles.stepWrap, { width }]}>
      {MADHABS.map(m => (
        <TouchableOpacity
          key={m.key}
          style={[styles.choiceCard, {
            backgroundColor: colors.surface,
            borderColor: madhab === m.key ? colors.primary : colors.border,
            borderWidth: madhab === m.key ? 2 : 1,
          }]}
          onPress={() => setMadhab(m.key)}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.choiceLabel, { color: colors.text }]}>{t(m.labelKey)}</Text>
            <Text style={[styles.choiceDesc, { color: colors.textMuted }]}>{m.desc}</Text>
          </View>
          {madhab === m.key && (
            <Text style={{ color: colors.primary, fontSize: 20 }}>✓</Text>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ── Step 4: Tema ───────────────────────────────────────────────────────────
function StepTheme({ colors, t, settings, updateTheme }: any) {
  return (
    <View style={[styles.stepWrap, { width }]}>
      {/* Mod */}
      <Text style={[styles.miniTitle, { color: colors.textMuted }]}>MOD</Text>
      <View style={[styles.modeRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {(['light', 'dark', 'system'] as ThemeMode[]).map(mode => (
          <TouchableOpacity
            key={mode}
            style={[styles.modeBtn, { backgroundColor: settings.mode === mode ? colors.primary : 'transparent' }]}
            onPress={() => updateTheme({ mode })}
          >
            <Text style={{ color: settings.mode === mode ? '#fff' : colors.textMuted, fontWeight: '600', fontSize: 13 }}>
              {t(`themes.mode.${mode}`)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Renk paleti */}
      <Text style={[styles.miniTitle, { color: colors.textMuted, marginTop: 20 }]}>RENK PALETİ</Text>
      <View style={styles.paletteRow}>
        {PALETTES.map(p => (
          <TouchableOpacity
            key={p.key}
            style={[styles.paletteItem, {
              borderColor: settings.palette === p.key ? p.color : 'transparent',
              borderWidth: 3,
              borderRadius: 14,
            }]}
            onPress={() => updateTheme({ palette: p.key })}
          >
            <View style={[styles.paletteCircle, { backgroundColor: p.color }]}>
              <Text style={{ fontSize: 20 }}>{p.emoji}</Text>
            </View>
            <Text style={[styles.paletteLabel, { color: colors.textSecondary, fontSize: 11 }]}>
              {t(`themes.palette.${p.key}`)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ── Step 5: Bildirimler ────────────────────────────────────────────────────
function StepNotifications({ colors, t }: any) {
  return (
    <View style={[styles.stepWrap, { width, justifyContent: 'center' }]}>
      <Text style={{ fontSize: 64, textAlign: 'center', marginBottom: 16 }}>🔔</Text>
      <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>
        {t('onboarding.step5.subtitle')}
      </Text>
      <View style={styles.featureList}>
        {[
          '5 vakit için özelleştirilebilir bildirim',
          'Namaz öncesi hatırlatma (kullanıcı seçer)',
          'Ezan sesi seçimi',
          'Sürekli geri sayım bildirimi',
        ].map((f, i) => (
          <View key={i} style={styles.featureRow}>
            <Text style={{ color: colors.primary, fontSize: 16, marginRight: 8 }}>✓</Text>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>{f}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  progressContainer: { flexDirection: 'row', gap: 6, paddingHorizontal: 20, paddingVertical: 12 },
  progressDot: { height: 4, borderRadius: 2 },
  stepTitle: { fontSize: 24, fontWeight: '800', paddingHorizontal: 24, marginBottom: 8 },
  stepWrap: { padding: 20, gap: 12 },
  stepSubtitle: { fontSize: 16, textAlign: 'center', lineHeight: 24, marginBottom: 20 },
  choiceCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16,
    borderRadius: 14, borderWidth: 1,
  },
  choiceLabel: { fontSize: 17, fontWeight: '700' },
  choiceDesc: { fontSize: 13, marginTop: 2 },
  navRow: {
    flexDirection: 'row', padding: 16, gap: 12, borderTopWidth: 1, alignItems: 'center',
  },
  backBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  backBtnText: { fontWeight: '600', fontSize: 15 },
  nextBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  nextBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  notifButtons: { flex: 1, gap: 8, alignItems: 'center' },
  skipText: { fontSize: 14, paddingVertical: 4 },
  locationBtn: { borderRadius: 12, paddingVertical: 14, paddingHorizontal: 32, alignSelf: 'center' },
  grantedBadge: { borderRadius: 12, padding: 16, alignItems: 'center' },
  miniTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 6 },
  modeRow: { flexDirection: 'row', borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  modeBtn: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  paletteRow: { flexDirection: 'row', justifyContent: 'space-around' },
  paletteItem: { alignItems: 'center', gap: 6, padding: 8 },
  paletteCircle: { width: 54, height: 54, borderRadius: 27, justifyContent: 'center', alignItems: 'center' },
  paletteLabel: { fontWeight: '600' },
  featureList: { gap: 12, alignSelf: 'stretch', paddingHorizontal: 16 },
  featureRow: { flexDirection: 'row', alignItems: 'center' },
});
