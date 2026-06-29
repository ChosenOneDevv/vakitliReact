import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import { useTheme } from '@/theme/ThemeContext';
import { useWomenTracking } from '@/hooks/useWomenTracking';
import type { PeriodRecord, BleedingType } from '@/types/women';

const TYPE_LABELS: Record<BleedingType, string> = {
  hayz: 'Hayız',
  nifas: 'Nifas',
  istihadha: 'İstihaza',
};

const TYPE_DESC: Record<BleedingType, string> = {
  hayz: 'Aylık hayız kanaması (3-10 gün)',
  nifas: 'Doğum sonrası lohusalık (maks. 40 gün)',
  istihadha: 'Düzensiz kanama (özür kanı)',
};

function PinScreen({ onUnlock }: { onUnlock: () => void }) {
  const { colors } = useTheme();
  const { getPin, setPin } = useWomenTracking();
  const [pin, setInput] = useState('');
  const [mode, setMode] = useState<'unlock' | 'set'>(getPin() ? 'unlock' : 'set');
  const [confirm, setConfirm] = useState('');
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');

  const handleSet = () => {
    if (step === 'enter') {
      if (pin.length < 4) { Alert.alert('', 'En az 4 rakam girin.'); return; }
      setStep('confirm');
      setConfirm(pin);
      setInput('');
      return;
    }
    if (pin !== confirm) { Alert.alert('', 'PIN uyuşmuyor. Tekrar deneyin.'); setInput(''); setStep('enter'); return; }
    setPin(pin);
    onUnlock();
  };

  const handleUnlock = () => {
    if (pin === getPin()) { onUnlock(); }
    else { Alert.alert('', 'Yanlış PIN.'); setInput(''); }
  };

  return (
    <View style={[styles.pinRoot, { backgroundColor: colors.background }]}>
      <Text style={[styles.pinTitle, { color: colors.text }]}>
        {mode === 'set' ? (step === 'enter' ? 'PIN Belirle' : 'PIN Onayla') : 'PIN Gir'}
      </Text>
      <Text style={[styles.pinSub, { color: colors.textSecondary }]}>
        {mode === 'set' ? 'Bu bölüm için gizli PIN belirleyin' : 'Kadın bölümüne erişmek için PIN girin'}
      </Text>
      <TextInput
        style={[styles.pinInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surface }]}
        value={pin}
        onChangeText={setInput}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={8}
        placeholder="••••"
        placeholderTextColor={colors.textSecondary}
        autoFocus
      />
      <TouchableOpacity
        style={[styles.pinBtn, { backgroundColor: colors.primary }]}
        onPress={mode === 'set' ? handleSet : handleUnlock}
      >
        <Text style={styles.pinBtnText}>{mode === 'set' ? (step === 'enter' ? 'İleri' : 'Kaydet') : 'Giriş'}</Text>
      </TouchableOpacity>
      {mode === 'set' && (
        <TouchableOpacity onPress={onUnlock} style={{ marginTop: 16 }}>
          <Text style={[styles.skipText, { color: colors.textSecondary }]}>PIN ayarlamadan devam et</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function StatusCard({ status, ongoing, onEndPeriod }: {
  status: ReturnType<typeof useWomenTracking>['fiqhStatus'];
  ongoing: PeriodRecord | null;
  onEndPeriod: () => void;
}) {
  const { colors } = useTheme();
  const exempt = status.isExemptFromPrayer;
  const cardColor = exempt ? '#e53e3e' : colors.primary;

  return (
    <View style={[styles.statusCard, { backgroundColor: cardColor + '22', borderColor: cardColor }]}>
      <Text style={[styles.statusTitle, { color: cardColor }]}>
        {exempt
          ? `${TYPE_LABELS[status.currentType ?? 'hayz']} — Muaf`
          : ongoing
          ? `${TYPE_LABELS[ongoing.type]} — Devam Ediyor`
          : 'Temizlik Dönemi'}
      </Text>
      {ongoing && (
        <Text style={[styles.statusSub, { color: colors.textSecondary }]}>
          Başlangıç: {dayjs(ongoing.startDate).format('D MMMM YYYY')}
          {' · '}
          {dayjs().diff(dayjs(ongoing.startDate), 'day') + 1}. gün
        </Text>
      )}
      <View style={styles.exemptRow}>
        <Text style={[styles.exemptBadge, { backgroundColor: exempt ? '#e53e3e22' : colors.primary + '22', color: exempt ? '#e53e3e' : colors.primary }]}>
          Namaz: {exempt ? 'Muaf' : 'Farz'}
        </Text>
        <Text style={[styles.exemptBadge, { backgroundColor: exempt ? '#e53e3e22' : colors.primary + '22', color: exempt ? '#e53e3e' : colors.primary }]}>
          Oruç: {exempt ? 'Muaf' : 'Farz'}
        </Text>
      </View>
      {ongoing && !ongoing.endDate && (
        <TouchableOpacity style={[styles.endBtn, { borderColor: cardColor }]} onPress={onEndPeriod}>
          <Text style={[styles.endBtnText, { color: cardColor }]}>Bugün Sona Erdi</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function RecordRow({ record, onDelete }: { record: PeriodRecord; onDelete: () => void }) {
  const { colors } = useTheme();
  const days = record.endDate
    ? dayjs(record.endDate).diff(dayjs(record.startDate), 'day') + 1
    : dayjs().diff(dayjs(record.startDate), 'day') + 1;

  const typeColor = record.type === 'hayz' ? '#e53e3e' : record.type === 'nifas' ? '#9f7aea' : colors.textSecondary;

  return (
    <View style={[styles.recRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={{ flex: 1 }}>
        <View style={styles.recTop}>
          <View style={[styles.typePill, { backgroundColor: typeColor + '22' }]}>
            <Text style={[styles.typePillText, { color: typeColor }]}>{TYPE_LABELS[record.type]}</Text>
          </View>
          <Text style={[styles.recDays, { color: colors.text }]}>{days} gün</Text>
        </View>
        <Text style={[styles.recDates, { color: colors.textSecondary }]}>
          {dayjs(record.startDate).format('D MMM YYYY')}
          {record.endDate ? ` → ${dayjs(record.endDate).format('D MMM YYYY')}` : ' → Devam ediyor'}
        </Text>
      </View>
      <TouchableOpacity onPress={onDelete} hitSlop={{ top: 8, left: 8, bottom: 8, right: 8 }}>
        <Text style={{ color: colors.textSecondary, fontSize: 18 }}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

function AddModal({
  visible,
  onClose,
  onSave,
}: {
  visible: boolean;
  onClose: () => void;
  onSave: (record: PeriodRecord) => void;
}) {
  const { colors } = useTheme();
  const [type, setType] = useState<'hayz' | 'nifas'>('hayz');
  const [startDate, setStartDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState('');

  const handleSave = () => {
    if (!startDate.match(/^\d{4}-\d{2}-\d{2}$/)) { Alert.alert('Hata', 'Geçerli tarih girin (YYYY-AA-GG)'); return; }
    if (endDate && !endDate.match(/^\d{4}-\d{2}-\d{2}$/)) { Alert.alert('Hata', 'Geçerli bitiş tarihi girin'); return; }
    onSave({
      id: `period_${Date.now()}`,
      startDate,
      endDate: endDate || null,
      type,
    });
    setStartDate(dayjs().format('YYYY-MM-DD'));
    setEndDate('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.modalBox, { backgroundColor: colors.surface }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Kayıt Ekle</Text>

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Tür</Text>
          <View style={styles.typeRow}>
            {(['hayz', 'nifas'] as const).map(t => (
              <TouchableOpacity
                key={t}
                style={[styles.typeBtn, { borderColor: type === t ? colors.primary : colors.border, backgroundColor: type === t ? colors.primary + '22' : 'transparent' }]}
                onPress={() => setType(t)}
              >
                <Text style={[styles.typeBtnText, { color: type === t ? colors.primary : colors.textSecondary }]}>{TYPE_LABELS[t]}</Text>
                <Text style={[styles.typeDesc, { color: colors.textSecondary }]}>{TYPE_DESC[t]}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Başlangıç Tarihi (YYYY-AA-GG)</Text>
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.background }]}
            value={startDate}
            onChangeText={setStartDate}
            placeholder="2026-05-01"
            placeholderTextColor={colors.textSecondary}
            keyboardType="numbers-and-punctuation"
          />

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Bitiş Tarihi (boş = devam ediyor)</Text>
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.background }]}
            value={endDate}
            onChangeText={setEndDate}
            placeholder="Boş bırakabilirsiniz"
            placeholderTextColor={colors.textSecondary}
            keyboardType="numbers-and-punctuation"
          />

          <View style={styles.modalBtns}>
            <TouchableOpacity style={[styles.modalBtn, { borderColor: colors.border }]} onPress={onClose}>
              <Text style={{ color: colors.textSecondary }}>İptal</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modalBtn, styles.modalBtnPrimary, { backgroundColor: colors.primary }]} onPress={handleSave}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Kaydet</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function WomenSectionScreen() {
  const { colors } = useTheme();
  const [unlocked, setUnlocked] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const {
    records, ongoing, fiqhStatus, stats, reload,
    startPeriod, endPeriod, removeRecord, addManualRecord, getPin,
  } = useWomenTracking();

  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  if (!unlocked) {
    const pin = getPin();
    if (pin) return <PinScreen onUnlock={() => setUnlocked(true)} />;
    // No PIN set yet — show set-or-skip screen
    return <PinScreen onUnlock={() => setUnlocked(true)} />;
  }

  const handleEndOngoing = () => {
    if (!ongoing) return;
    Alert.alert('Bugün Sona Erdi', `${TYPE_LABELS[ongoing.type]} dönemi bugün (${dayjs().format('D MMM')}) sona eriyor mu?`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Evet', onPress: () => endPeriod(ongoing.id, dayjs().format('YYYY-MM-DD')) },
    ]);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Sil', 'Bu kayıt silinsin mi?', [
      { text: 'İptal', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => removeRecord(id) },
    ]);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Status card */}
        <View style={{ margin: 16, marginBottom: 8 }}>
          <StatusCard status={fiqhStatus} ongoing={ongoing} onEndPeriod={handleEndOngoing} />
        </View>

        {/* Stats row */}
        {stats.total > 0 && (
          <View style={[styles.statsRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: colors.primary }]}>{stats.total}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Toplam</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: colors.primary }]}>{stats.avgLength}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Ort. süre (gün)</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: colors.primary }]}>{stats.avgCycle || '—'}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Ort. döngü (gün)</Text>
            </View>
          </View>
        )}

        {/* Fiqh info */}
        <View style={[styles.infoBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.infoTitle, { color: colors.text }]}>Hanefi Fıkıh Kuralları</Text>
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            {'• Hayız: en az 3, en fazla 10 gün\n• Tuhr (temizlik): en az 15 gün\n• Nifas: en fazla 40 gün\n• Hayız/nifas döneminde namaz ve oruç muaf'}
          </Text>
        </View>

        {/* Section header */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>GEÇMİŞ KAYITLAR</Text>
          <TouchableOpacity onPress={() => setShowAdd(true)}>
            <Text style={[styles.addLink, { color: colors.primary }]}>+ Ekle</Text>
          </TouchableOpacity>
        </View>

        {records.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Henüz kayıt yok. + Ekle ile başlayın.</Text>
        ) : (
          records.map(r => (
            <RecordRow key={r.id} record={r} onDelete={() => handleDelete(r.id)} />
          ))
        )}

        {/* Privacy note */}
        <View style={[styles.privacyBox, { backgroundColor: colors.surface + 'aa' }]}>
          <Text style={[styles.privacyText, { color: colors.textSecondary }]}>
            🔒 Bu bölümdeki tüm veriler yalnızca cihazınızda şifreli olarak saklanır. Hiçbir veri sunucuya gönderilmez.
          </Text>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>

      <AddModal
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onSave={addManualRecord}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pinRoot: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  pinTitle: { fontSize: 24, fontWeight: '700', marginBottom: 8 },
  pinSub: { fontSize: 14, textAlign: 'center', marginBottom: 32 },
  pinInput: {
    borderWidth: 1, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 14,
    fontSize: 24, letterSpacing: 8, textAlign: 'center', marginBottom: 16, width: '100%',
  },
  pinBtn: { borderRadius: 12, paddingVertical: 14, width: '100%', alignItems: 'center' },
  pinBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  skipText: { fontSize: 13, textDecorationLine: 'underline' },
  statusCard: { borderRadius: 16, borderWidth: 1, padding: 16 },
  statusTitle: { fontSize: 18, fontWeight: '700', marginBottom: 6 },
  statusSub: { fontSize: 13, marginBottom: 12 },
  exemptRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  exemptBadge: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4, fontSize: 13, fontWeight: '600' },
  endBtn: { borderWidth: 1, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  endBtnText: { fontSize: 14, fontWeight: '600' },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16, marginBottom: 12,
    borderRadius: 14, borderWidth: 1, padding: 12,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, marginTop: 2, textAlign: 'center' },
  statDivider: { width: 1, marginHorizontal: 4 },
  infoBox: {
    marginHorizontal: 16, marginBottom: 12,
    borderRadius: 14, borderWidth: 1, padding: 14,
  },
  infoTitle: { fontSize: 14, fontWeight: '700', marginBottom: 6 },
  infoText: { fontSize: 13, lineHeight: 20 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 8,
    marginTop: 4,
  },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  addLink: { fontSize: 14, fontWeight: '600' },
  emptyText: { textAlign: 'center', marginTop: 24, marginHorizontal: 32, lineHeight: 22 },
  recRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  recTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  typePill: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  typePillText: { fontSize: 12, fontWeight: '700' },
  recDays: { fontSize: 14, fontWeight: '700' },
  recDates: { fontSize: 12 },
  privacyBox: { margin: 16, borderRadius: 12, padding: 12 },
  privacyText: { fontSize: 12, textAlign: 'center', lineHeight: 18 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000055' },
  modalBox: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, textAlign: 'center' },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6, marginTop: 4 },
  typeRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  typeBtn: { flex: 1, borderWidth: 1, borderRadius: 12, padding: 12 },
  typeBtnText: { fontSize: 14, fontWeight: '700', marginBottom: 2 },
  typeDesc: { fontSize: 11, lineHeight: 16 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 12, fontSize: 15 },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  modalBtn: { flex: 1, borderWidth: 1, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  modalBtnPrimary: { borderWidth: 0 },
});
