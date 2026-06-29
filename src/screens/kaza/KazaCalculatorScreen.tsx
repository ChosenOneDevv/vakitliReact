import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeContext';
import { useKazaTracking } from '@/hooks/useKazaTracking';
import { KazaCount } from '@/types/prayer';

type Mode = 'never' | 'started' | 'periods';
type Step = 'info' | 'mode' | 'started' | 'periods' | 'result';
type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'witr';

const PRAYERS: Array<{ key: PrayerKey; icon: string; tr: string; en: string }> = [
  { key: 'fajr',    icon: '🌙', tr: 'Sabah',  en: 'Fajr'    },
  { key: 'dhuhr',   icon: '☀️', tr: 'Öğle',   en: 'Dhuhr'   },
  { key: 'asr',     icon: '🌤', tr: 'İkindi', en: 'Asr'     },
  { key: 'maghrib', icon: '🌇', tr: 'Akşam',  en: 'Maghrib' },
  { key: 'isha',    icon: '🌃', tr: 'Yatsı',  en: 'Isha'    },
  { key: 'witr',    icon: '🤲', tr: 'Vitir',  en: 'Witr'    },
];

const FARD_PRAYERS = PRAYERS.filter(p => p.key !== 'witr');
const CURRENT_YEAR = dayjs().year();

interface Period {
  id: string;
  startYear: string;
  startMonth: string;
  endYear: string;
  endMonth: string;
  missedPrayers: PrayerKey[];
}

type CalcResult = Record<PrayerKey, number> & { totalDays: number };

function monthLabel(m: number) {
  const names = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
  return names[m - 1] ?? m;
}

function daysBetween(sy: string, sm: string, ey: string, em: string): number {
  const start = dayjs(`${sy}-${sm.padStart(2, '0')}-01`);
  const end = dayjs(`${ey}-${em.padStart(2, '0')}-01`);
  return Math.max(0, end.diff(start, 'day'));
}

function emptyResult(): CalcResult {
  return { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0, witr: 0, totalDays: 0 };
}

export default function KazaCalculatorScreen() {
  const { colors, fontScale } = useTheme();
  const { i18n } = useTranslation();
  const navigation = useNavigation();
  const { kaza, addBulk } = useKazaTracking();
  const lang = i18n.language as 'tr' | 'en';

  // Step state
  const [step, setStep] = useState<Step>('info');
  const [mode, setMode] = useState<Mode | null>(null);

  // Puberty info
  const [pubertyYear, setPubertyYear] = useState('');
  const [pubertyMonth, setPubertyMonth] = useState('1');

  // "Started praying" mode
  const [startYear, setStartYear] = useState('');
  const [startMonth, setStartMonth] = useState('1');

  // Periods mode
  const [periods, setPeriods] = useState<Period[]>([]);

  // Result
  const [result, setResult] = useState<CalcResult | null>(null);

  // ── Validators ───────────────────────────────────────────────────────────
  function validateYear(y: string): boolean {
    const n = parseInt(y, 10);
    return !isNaN(n) && n >= 1900 && n <= CURRENT_YEAR;
  }

  // ── Calculation ───────────────────────────────────────────────────────────
  function calculate(): CalcResult | null {
    if (!validateYear(pubertyYear)) return null;
    const res = emptyResult();

    if (mode === 'never') {
      const days = daysBetween(pubertyYear, pubertyMonth, String(CURRENT_YEAR), String(dayjs().month() + 1));
      PRAYERS.forEach(p => res[p.key] = days);
      res.totalDays = days;
    }

    else if (mode === 'started') {
      if (!validateYear(startYear)) return null;
      const days = daysBetween(pubertyYear, pubertyMonth, startYear, startMonth);
      PRAYERS.forEach(p => res[p.key] = days);
      res.totalDays = days;
    }

    else if (mode === 'periods') {
      if (periods.length === 0) return null;
      for (const period of periods) {
        if (!validateYear(period.startYear) || !validateYear(period.endYear)) continue;
        const days = daysBetween(period.startYear, period.startMonth, period.endYear, period.endMonth);
        res.totalDays += days;
        period.missedPrayers.forEach(pk => {
          res[pk] += days;
        });
      }
    }

    return res;
  }

  // ── Period helpers ────────────────────────────────────────────────────────
  function addPeriod() {
    const newPeriod: Period = {
      id: Date.now().toString(),
      startYear: pubertyYear,
      startMonth: '1',
      endYear: String(CURRENT_YEAR),
      endMonth: String(dayjs().month() + 1),
      missedPrayers: ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'witr'],
    };
    setPeriods(prev => [...prev, newPeriod]);
  }

  function updatePeriod(id: string, changes: Partial<Period>) {
    setPeriods(prev => prev.map(p => p.id === id ? { ...p, ...changes } : p));
  }

  function toggleMissedPrayer(periodId: string, prayer: PrayerKey) {
    const period = periods.find(p => p.id === periodId);
    if (!period) return;
    const has = period.missedPrayers.includes(prayer);
    const next = has
      ? period.missedPrayers.filter(pk => pk !== prayer)
      : [...period.missedPrayers, prayer];
    updatePeriod(periodId, { missedPrayers: next });
  }

  function removePeriod(id: string) {
    setPeriods(prev => prev.filter(p => p.id !== id));
  }

  // ── Navigation ───────────────────────────────────────────────────────────
  function goNextFromInfo() {
    if (!validateYear(pubertyYear)) {
      Alert.alert(lang === 'tr' ? 'Hata' : 'Error', lang === 'tr' ? 'Geçerli bir ergenlik yılı girin.' : 'Enter a valid puberty year.');
      return;
    }
    setStep('mode');
  }

  function selectMode(m: Mode) {
    setMode(m);
    if (m === 'never') {
      const r = calculate();
      // recalc with never mode directly
      if (validateYear(pubertyYear)) {
        const days = daysBetween(pubertyYear, pubertyMonth, String(CURRENT_YEAR), String(dayjs().month() + 1));
        const res = emptyResult();
        PRAYERS.forEach(p => res[p.key] = days);
        res.totalDays = days;
        setResult(res);
        setStep('result');
      }
    } else if (m === 'started') {
      setStep('started');
    } else {
      setStep('periods');
    }
  }

  function goNextFromStarted() {
    if (!validateYear(startYear)) {
      Alert.alert(lang === 'tr' ? 'Hata' : 'Error', lang === 'tr' ? 'Geçerli bir başlangıç yılı girin.' : 'Enter a valid start year.');
      return;
    }
    const r = calculate();
    if (!r) return;
    setResult(r);
    setStep('result');
  }

  function goNextFromPeriods() {
    if (periods.length === 0) {
      Alert.alert(lang === 'tr' ? 'Hata' : 'Error', lang === 'tr' ? 'En az bir dönem ekleyin.' : 'Add at least one period.');
      return;
    }
    const r = calculate();
    if (!r) return;
    setResult(r);
    setStep('result');
  }

  function applyResult() {
    if (!result) return;
    const increments: Partial<Record<keyof KazaCount, number>> = {};
    PRAYERS.forEach(prayer => {
      const count = result[prayer.key];
      if (count > 0) increments[prayer.key as keyof KazaCount] = count;
    });
    addBulk(increments);
    Alert.alert(
      lang === 'tr' ? 'Eklendi ✓' : 'Added ✓',
      lang === 'tr' ? 'Kaza namazları sayacınıza eklendi.' : 'Makeup prayers added to your tracker.',
      [{ text: 'OK', onPress: () => navigation.goBack() }],
    );
  }

  // ── Render helpers ────────────────────────────────────────────────────────
  function MonthPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
        <View style={styles.monthRow}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
            <TouchableOpacity
              key={m}
              style={[
                styles.monthChip,
                {
                  backgroundColor: value === String(m) ? colors.primary : colors.background,
                  borderColor: value === String(m) ? colors.primary : colors.border,
                },
              ]}
              onPress={() => onChange(String(m))}
            >
              <Text style={{
                color: value === String(m) ? '#fff' : colors.textMuted,
                fontSize: 12 * fontScale, fontWeight: '600',
              }}>
                {monthLabel(m)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    );
  }

  function YearInput({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
    return (
      <View style={{ gap: 6 }}>
        <Text style={[styles.fieldLabel, { color: colors.textMuted, fontSize: 13 * fontScale }]}>{label}</Text>
        <TextInput
          style={[styles.yearInput, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text, fontSize: 16 * fontScale }]}
          value={value}
          onChangeText={onChange}
          keyboardType="number-pad"
          maxLength={4}
          placeholder={String(CURRENT_YEAR - 10)}
          placeholderTextColor={colors.textMuted}
        />
      </View>
    );
  }

  function SectionCard({ children }: { children: React.ReactNode }) {
    return (
      <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {children}
      </View>
    );
  }

  function StepHeader({ title, sub }: { title: string; sub?: string }) {
    return (
      <View style={{ gap: 4 }}>
        <Text style={[styles.stepTitle, { color: colors.text, fontSize: 20 * fontScale }]}>{title}</Text>
        {sub && <Text style={[styles.stepSub, { color: colors.textMuted, fontSize: 14 * fontScale }]}>{sub}</Text>}
      </View>
    );
  }

  // ── Steps ─────────────────────────────────────────────────────────────────
  function renderInfo() {
    return (
      <>
        <StepHeader
          title={lang === 'tr' ? '📅 Ergenlik Tarihi' : '📅 Puberty Date'}
          sub={lang === 'tr' ? 'Namaz yükümlülüğünüzün başladığı tahmini tarih' : 'Approximate date when prayer became obligatory'}
        />
        <SectionCard>
          <YearInput
            value={pubertyYear}
            onChange={setPubertyYear}
            label={lang === 'tr' ? 'Ergenlik Yılı' : 'Puberty Year'}
          />
          <Text style={[styles.fieldLabel, { color: colors.textMuted, fontSize: 13 * fontScale, marginTop: 12 }]}>
            {lang === 'tr' ? 'Ergenlik Ayı (yaklaşık)' : 'Puberty Month (approx.)'}
          </Text>
          <MonthPicker value={pubertyMonth} onChange={setPubertyMonth} />
        </SectionCard>

        <View style={[styles.hintBox, { backgroundColor: colors.primary + '15', borderColor: colors.primary + '40' }]}>
          <Text style={[{ color: colors.primary, fontSize: 12 * fontScale, lineHeight: 18 }]}>
            💡 {lang === 'tr'
              ? 'Erkeklerde genellikle 12-15, kızlarda 9-13 yaşında başlar. Doğum yılınıza ergenlik yaşınızı ekleyin.'
              : 'Typically age 12-15 for boys, 9-13 for girls. Add puberty age to your birth year.'}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: colors.primary }]}
          onPress={goNextFromInfo}
        >
          <Text style={[styles.nextBtnText, { fontSize: 16 * fontScale }]}>
            {lang === 'tr' ? 'İlerle →' : 'Next →'}
          </Text>
        </TouchableOpacity>
      </>
    );
  }

  function renderMode() {
    const options = [
      {
        key: 'never' as Mode,
        icon: '🚫',
        title: lang === 'tr' ? 'Hiç namaz kılmadım' : 'I never prayed',
        sub: lang === 'tr'
          ? `${pubertyYear} yılından bugüne kadar tüm namazlar kaza`
          : `All prayers missed from ${pubertyYear} to today`,
      },
      {
        key: 'started' as Mode,
        icon: '📆',
        title: lang === 'tr' ? 'Belirli tarihten itibaren kılıyorum' : 'I started praying from a date',
        sub: lang === 'tr'
          ? 'Ergenlikten namaza başladığınız tarihe kadar kaza hesaplanır'
          : 'Kaza calculated from puberty to when you started',
      },
      {
        key: 'periods' as Mode,
        icon: '📊',
        title: lang === 'tr' ? 'Dönemli geçmiş (detaylı)' : 'Periodic history (detailed)',
        sub: lang === 'tr'
          ? 'Farklı dönemler için hangi namazları kıldığınızı belirtin'
          : 'Specify which prayers you missed in each period',
      },
    ];

    return (
      <>
        <StepHeader
          title={lang === 'tr' ? '📖 Namaz Geçmişi' : '📖 Prayer History'}
          sub={lang === 'tr' ? 'Durumunuza en uygun seçeneği seçin' : 'Choose the option that best describes your situation'}
        />
        {options.map(opt => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.modeCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => selectMode(opt.key)}
          >
            <Text style={{ fontSize: 28 }}>{opt.icon}</Text>
            <View style={styles.flex}>
              <Text style={[styles.modeTitle, { color: colors.text, fontSize: 15 * fontScale }]}>
                {opt.title}
              </Text>
              <Text style={[styles.modeSub, { color: colors.textMuted, fontSize: 12 * fontScale }]}>
                {opt.sub}
              </Text>
            </View>
            <Text style={{ color: colors.primary, fontSize: 18 }}>›</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity onPress={() => setStep('info')} style={styles.backLink}>
          <Text style={[{ color: colors.textMuted, fontSize: 14 * fontScale }]}>← {lang === 'tr' ? 'Geri' : 'Back'}</Text>
        </TouchableOpacity>
      </>
    );
  }

  function renderStarted() {
    return (
      <>
        <StepHeader
          title={lang === 'tr' ? '📆 Namaz Başlangıcı' : '📆 Prayer Start Date'}
          sub={lang === 'tr'
            ? `${pubertyYear} yılından bu tarihe kadar olan süre kaza olarak hesaplanır`
            : `Period from ${pubertyYear} to this date will be calculated as kaza`}
        />
        <SectionCard>
          <YearInput
            value={startYear}
            onChange={setStartYear}
            label={lang === 'tr' ? 'Namazı Düzenli Kılmaya Başladığım Yıl' : 'Year I Started Praying Regularly'}
          />
          <Text style={[styles.fieldLabel, { color: colors.textMuted, fontSize: 13 * fontScale, marginTop: 12 }]}>
            {lang === 'tr' ? 'Başlangıç Ayı' : 'Start Month'}
          </Text>
          <MonthPicker value={startMonth} onChange={setStartMonth} />
        </SectionCard>

        {startYear.length === 4 && validateYear(startYear) && (
          <View style={[styles.hintBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[{ color: colors.text, fontSize: 13 * fontScale }]}>
              📊 {lang === 'tr' ? 'Hesaplanacak süre:' : 'Period to calculate:'}{' '}
              <Text style={{ fontWeight: '700', color: colors.primary }}>
                ~{daysBetween(pubertyYear, pubertyMonth, startYear, startMonth)} {lang === 'tr' ? 'gün' : 'days'}
              </Text>
            </Text>
          </View>
        )}

        <TouchableOpacity style={[styles.nextBtn, { backgroundColor: colors.primary }]} onPress={goNextFromStarted}>
          <Text style={[styles.nextBtnText, { fontSize: 16 * fontScale }]}>
            {lang === 'tr' ? 'Hesapla' : 'Calculate'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setStep('mode')} style={styles.backLink}>
          <Text style={[{ color: colors.textMuted, fontSize: 14 * fontScale }]}>← {lang === 'tr' ? 'Geri' : 'Back'}</Text>
        </TouchableOpacity>
      </>
    );
  }

  function renderPeriods() {
    return (
      <>
        <StepHeader
          title={lang === 'tr' ? '📊 Dönemler' : '📊 Periods'}
          sub={lang === 'tr'
            ? 'Her dönem için tarih aralığını ve kılınmayan namazları belirtin'
            : 'Specify date range and missed prayers for each period'}
        />

        {periods.map((period, idx) => (
          <View key={period.id} style={[styles.periodCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.periodHeader}>
              <Text style={[{ color: colors.text, fontSize: 14 * fontScale, fontWeight: '700' }]}>
                {lang === 'tr' ? `Dönem ${idx + 1}` : `Period ${idx + 1}`}
              </Text>
              <TouchableOpacity onPress={() => removePeriod(period.id)}>
                <Text style={{ color: colors.error, fontSize: 18 }}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Date Range */}
            <View style={styles.dateRow}>
              <View style={styles.flex}>
                <Text style={[styles.fieldLabel, { color: colors.textMuted, fontSize: 12 * fontScale }]}>
                  {lang === 'tr' ? 'Başlangıç Yılı' : 'Start Year'}
                </Text>
                <TextInput
                  style={[styles.yearInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  value={period.startYear}
                  onChangeText={v => updatePeriod(period.id, { startYear: v })}
                  keyboardType="number-pad"
                  maxLength={4}
                  placeholder="2010"
                  placeholderTextColor={colors.textMuted}
                />
              </View>
              <Text style={{ color: colors.textMuted, marginTop: 24 }}>→</Text>
              <View style={styles.flex}>
                <Text style={[styles.fieldLabel, { color: colors.textMuted, fontSize: 12 * fontScale }]}>
                  {lang === 'tr' ? 'Bitiş Yılı' : 'End Year'}
                </Text>
                <TextInput
                  style={[styles.yearInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  value={period.endYear}
                  onChangeText={v => updatePeriod(period.id, { endYear: v })}
                  keyboardType="number-pad"
                  maxLength={4}
                  placeholder={String(CURRENT_YEAR)}
                  placeholderTextColor={colors.textMuted}
                />
              </View>
            </View>

            {/* Days preview */}
            {validateYear(period.startYear) && validateYear(period.endYear) && (
              <Text style={[{ color: colors.textMuted, fontSize: 12 * fontScale }]}>
                ≈ {daysBetween(period.startYear, period.startMonth, period.endYear, period.endMonth)} {lang === 'tr' ? 'gün' : 'days'}
              </Text>
            )}

            {/* Missing prayers toggle */}
            <Text style={[styles.fieldLabel, { color: colors.textMuted, fontSize: 12 * fontScale, marginTop: 8 }]}>
              {lang === 'tr' ? 'Bu dönemde kılınmayan namazlar:' : 'Prayers missed in this period:'}
            </Text>
            <View style={styles.prayerToggleRow}>
              {PRAYERS.map(p => {
                const selected = period.missedPrayers.includes(p.key);
                return (
                  <TouchableOpacity
                    key={p.key}
                    style={[
                      styles.prayerToggleBtn,
                      {
                        backgroundColor: selected ? colors.primary : colors.background,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => toggleMissedPrayer(period.id, p.key)}
                  >
                    <Text style={{ fontSize: 14 }}>{p.icon}</Text>
                    <Text style={{ color: selected ? '#fff' : colors.textMuted, fontSize: 11 * fontScale, fontWeight: '600' }}>
                      {lang === 'tr' ? p.tr : p.en}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Quick select */}
            <View style={styles.quickRow}>
              <TouchableOpacity
                style={[styles.quickBtn, { borderColor: colors.border }]}
                onPress={() => updatePeriod(period.id, { missedPrayers: PRAYERS.map(p => p.key) })}
              >
                <Text style={[{ color: colors.textMuted, fontSize: 11 * fontScale }]}>
                  {lang === 'tr' ? 'Tümü' : 'All'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.quickBtn, { borderColor: colors.border }]}
                onPress={() => updatePeriod(period.id, { missedPrayers: [] })}
              >
                <Text style={[{ color: colors.textMuted, fontSize: 11 * fontScale }]}>
                  {lang === 'tr' ? 'Hiçbiri' : 'None'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.quickBtn, { borderColor: colors.border }]}
                onPress={() => updatePeriod(period.id, { missedPrayers: ['fajr', 'witr'] })}
              >
                <Text style={[{ color: colors.textMuted, fontSize: 11 * fontScale }]}>
                  {lang === 'tr' ? 'Sabah+Vitir' : 'Fajr+Witr'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.addPeriodBtn, { borderColor: colors.primary }]}
          onPress={addPeriod}
        >
          <Text style={[{ color: colors.primary, fontSize: 15 * fontScale, fontWeight: '600' }]}>
            + {lang === 'tr' ? 'Dönem Ekle' : 'Add Period'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.nextBtn, { backgroundColor: colors.primary }]} onPress={goNextFromPeriods}>
          <Text style={[styles.nextBtnText, { fontSize: 16 * fontScale }]}>
            {lang === 'tr' ? 'Hesapla' : 'Calculate'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setStep('mode')} style={styles.backLink}>
          <Text style={[{ color: colors.textMuted, fontSize: 14 * fontScale }]}>← {lang === 'tr' ? 'Geri' : 'Back'}</Text>
        </TouchableOpacity>
      </>
    );
  }

  function renderResult() {
    if (!result) return null;
    const totalPrayers = PRAYERS.reduce((sum, p) => sum + result[p.key], 0);

    return (
      <>
        <StepHeader
          title={lang === 'tr' ? '📋 Hesap Sonucu' : '📋 Calculation Result'}
          sub={lang === 'tr'
            ? `~${result.totalDays.toLocaleString()} günlük kaza hesabı`
            : `~${result.totalDays.toLocaleString()} day kaza calculation`}
        />

        <SectionCard>
          {PRAYERS.map(p => (
            <View key={p.key} style={styles.resultRow}>
              <Text style={{ fontSize: 20 }}>{p.icon}</Text>
              <Text style={[styles.resultLabel, { color: colors.text, fontSize: 15 * fontScale }]}>
                {lang === 'tr' ? p.tr : p.en}
              </Text>
              <Text style={[styles.resultCount, { color: colors.primary, fontSize: 16 * fontScale }]}>
                {result[p.key].toLocaleString()}
              </Text>
            </View>
          ))}
          <View style={[styles.totalRow, { borderTopColor: colors.border }]}>
            <Text style={[{ color: colors.text, fontSize: 15 * fontScale, fontWeight: '700' }]}>
              {lang === 'tr' ? 'Toplam' : 'Total'}
            </Text>
            <Text style={[{ color: colors.primary, fontSize: 18 * fontScale, fontWeight: '900' }]}>
              {totalPrayers.toLocaleString()}
            </Text>
          </View>
        </SectionCard>

        <View style={[styles.hintBox, { backgroundColor: colors.primary + '15', borderColor: colors.primary + '40' }]}>
          <Text style={[{ color: colors.primary, fontSize: 12 * fontScale, lineHeight: 18 }]}>
            💡 {lang === 'tr'
              ? 'Bu sonuçlar mevcut kaza sayacınıza EKLENECEKTİR. Mevcut sayılar korunur.'
              : 'These results will be ADDED to your existing kaza counter. Existing counts are preserved.'}
          </Text>
        </View>

        <TouchableOpacity style={[styles.nextBtn, { backgroundColor: colors.primary }]} onPress={applyResult}>
          <Text style={[styles.nextBtnText, { fontSize: 16 * fontScale }]}>
            ✓ {lang === 'tr' ? 'Kaza Sayacıma Ekle' : 'Add to My Kaza Counter'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setStep(mode === 'never' ? 'mode' : mode === 'started' ? 'started' : 'periods')} style={styles.backLink}>
          <Text style={[{ color: colors.textMuted, fontSize: 14 * fontScale }]}>← {lang === 'tr' ? 'Geri Dön' : 'Go Back'}</Text>
        </TouchableOpacity>
      </>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Progress indicator */}
          <View style={styles.progressSteps}>
            {(['info', 'mode', step === 'started' ? 'started' : 'periods', 'result'] as const).map((s, i) => {
              const labels = lang === 'tr'
                ? ['Ergenlik', 'Geçmiş', 'Detay', 'Sonuç']
                : ['Puberty', 'History', 'Detail', 'Result'];
              const steps: Step[] = ['info', 'mode', mode === 'started' ? 'started' : 'periods', 'result'];
              const currentIdx = steps.indexOf(step);
              const active = i <= currentIdx;
              return (
                <View key={i} style={styles.progressItem}>
                  <View style={[styles.progressDot, { backgroundColor: active ? colors.primary : colors.border }]} />
                  <Text style={[styles.progressLabel, { color: active ? colors.primary : colors.textMuted, fontSize: 10 * fontScale }]}>
                    {labels[i]}
                  </Text>
                </View>
              );
            })}
          </View>

          {step === 'info'    && renderInfo()}
          {step === 'mode'    && renderMode()}
          {step === 'started' && renderStarted()}
          {step === 'periods' && renderPeriods()}
          {step === 'result'  && renderResult()}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 16, paddingBottom: 48 },
  progressSteps: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginBottom: 8 },
  progressItem: { alignItems: 'center', gap: 4 },
  progressDot: { width: 10, height: 10, borderRadius: 5 },
  progressLabel: { fontWeight: '600' },
  stepTitle: { fontWeight: '900', letterSpacing: -0.5 },
  stepSub: { lineHeight: 20 },
  sectionCard: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 8 },
  fieldLabel: { fontWeight: '600' },
  yearInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontWeight: '600' },
  monthRow: { flexDirection: 'row', gap: 6, paddingRight: 16 },
  monthChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16, borderWidth: 1 },
  hintBox: { borderRadius: 12, padding: 12, borderWidth: 1 },
  nextBtn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  nextBtnText: { color: '#fff', fontWeight: '700' },
  backLink: { alignItems: 'center', paddingVertical: 8 },
  modeCard: { borderRadius: 16, padding: 16, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  modeTitle: { fontWeight: '700', marginBottom: 3 },
  modeSub: { lineHeight: 16 },
  flex: { flex: 1 },
  periodCard: { borderRadius: 16, padding: 14, borderWidth: 1, gap: 8 },
  periodHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  prayerToggleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  prayerToggleBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, borderWidth: 1, alignItems: 'center', gap: 2 },
  quickRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  quickBtn: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1 },
  addPeriodBtn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', borderWidth: 1.5, borderStyle: 'dashed' },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  resultLabel: { flex: 1, fontWeight: '600' },
  resultCount: { fontWeight: '900' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, paddingTop: 12, marginTop: 4 },
});
