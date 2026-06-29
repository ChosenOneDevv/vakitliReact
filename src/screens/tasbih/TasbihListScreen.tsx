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
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { TasbihStackParamList } from '@/navigation/TasbihNavigator';
import { useTasbihList } from '@/hooks/useTasbih';
import { useTheme } from '@/theme/ThemeContext';
import type { TasbihItem } from '@/types/tasbih';
import dayjs from 'dayjs';

type Nav = NativeStackNavigationProp<TasbihStackParamList, 'TasbihList'>;

function WeekBar({ data }: { data: Array<{ date: string; count: number }> }) {
  const { colors } = useTheme();
  const max = Math.max(...data.map(d => d.count), 1);
  const today = dayjs().format('YYYY-MM-DD');
  return (
    <View style={styles.weekWrap}>
      {data.map(d => (
        <View key={d.date} style={styles.barCol}>
          <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.barFill,
                {
                  height: `${(d.count / max) * 100}%` as any,
                  backgroundColor: d.date === today ? colors.primary : colors.primary + '66',
                },
              ]}
            />
          </View>
          <Text style={[styles.barDay, { color: colors.textSecondary }]}>
            {dayjs(d.date).format('dd')[0]}
          </Text>
        </View>
      ))}
    </View>
  );
}

function TasbihCard({
  item,
  todayCount,
  onPress,
  onDelete,
}: {
  item: TasbihItem;
  todayCount: number;
  onPress: () => void;
  onDelete?: () => void;
}) {
  const { colors } = useTheme();
  const progress = Math.min(todayCount / item.targetCount, 1);
  const laps = Math.floor(todayCount / item.targetCount);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={onPress}
      onLongPress={onDelete}
      activeOpacity={0.75}
    >
      <View style={styles.cardTop}>
        <View style={styles.cardInfo}>
          <Text style={[styles.cardArabic, { color: colors.text }]}>{item.arabicText}</Text>
          <Text style={[styles.cardName, { color: colors.primary }]}>{item.nameTr}</Text>
          {item.transliteration ? (
            <Text style={[styles.cardTranslit, { color: colors.textSecondary }]}>{item.transliteration}</Text>
          ) : null}
        </View>
        <View style={styles.cardRight}>
          <Text style={[styles.cardCount, { color: todayCount > 0 ? colors.primary : colors.textSecondary }]}>
            {todayCount}
          </Text>
          <Text style={[styles.cardTarget, { color: colors.textSecondary }]}>/{item.targetCount}</Text>
          {laps > 0 && (
            <View style={[styles.lapBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.lapText}>{laps}×</Text>
            </View>
          )}
        </View>
      </View>
      <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` as any, backgroundColor: colors.primary }]} />
      </View>
    </TouchableOpacity>
  );
}

function AddCustomModal({
  visible,
  onClose,
  onSave,
}: {
  visible: boolean;
  onClose: () => void;
  onSave: (item: TasbihItem) => void;
}) {
  const { colors } = useTheme();
  const [nameTr, setNameTr] = useState('');
  const [arabicText, setArabicText] = useState('');
  const [transliteration, setTransliteration] = useState('');
  const [targetCount, setTargetCount] = useState('33');

  const handleSave = () => {
    if (!nameTr.trim()) { Alert.alert('Hata', 'İsim alanı zorunludur.'); return; }
    const target = parseInt(targetCount, 10);
    if (!target || target < 1) { Alert.alert('Hata', 'Geçerli bir hedef girin.'); return; }
    onSave({
      id: `custom_${Date.now()}`,
      nameTr: nameTr.trim(),
      arabicText: arabicText.trim(),
      transliteration: transliteration.trim(),
      meaningTr: '',
      meaningEn: '',
      targetCount: target,
      isPreset: false,
    } as any);
    setNameTr(''); setArabicText(''); setTransliteration(''); setTargetCount('33');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.modalBox, { backgroundColor: colors.surface }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Özel Tesbihat Ekle</Text>
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.background }]}
            placeholder="İsim (zorunlu)"
            placeholderTextColor={colors.textSecondary}
            value={nameTr}
            onChangeText={setNameTr}
          />
          <TextInput
            style={[styles.input, styles.arabicInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.background }]}
            placeholder="Arapça metin (isteğe bağlı)"
            placeholderTextColor={colors.textSecondary}
            value={arabicText}
            onChangeText={setArabicText}
            textAlign="right"
          />
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.background }]}
            placeholder="Okunuş (isteğe bağlı)"
            placeholderTextColor={colors.textSecondary}
            value={transliteration}
            onChangeText={setTransliteration}
          />
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.background }]}
            placeholder="Hedef sayı"
            placeholderTextColor={colors.textSecondary}
            value={targetCount}
            onChangeText={setTargetCount}
            keyboardType="number-pad"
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

export default function TasbihListScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const { presets, customs, todayTotal, weeklyData, todayCountFor, addCustom, removeCustom, reload } = useTasbihList();
  const [showModal, setShowModal] = useState(false);

  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  const goCounter = (id: string) => navigation.navigate('TasbihCounter', { tasbihId: id });

  const confirmDelete = (item: TasbihItem) => {
    Alert.alert('Sil', `"${item.nameTr}" silinsin mi?`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => removeCustom(item.id) },
    ]);
  };

  const allItems = [...presets, ...customs];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Stats header */}
        <View style={[styles.statsCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: colors.primary }]}>{todayTotal}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Bugün toplam</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <WeekBar data={weeklyData} />
          </View>
        </View>

        {/* Section label */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>TESBİHAT</Text>

        {allItems.map(item => (
          <TasbihCard
            key={item.id}
            item={item}
            todayCount={todayCountFor(item.id)}
            onPress={() => goCounter(item.id)}
            onDelete={item.isPreset ? undefined : () => confirmDelete(item)}
          />
        ))}

        {/* Add custom */}
        <TouchableOpacity
          style={[styles.addBtn, { borderColor: colors.primary }]}
          onPress={() => setShowModal(true)}
        >
          <Text style={[styles.addBtnText, { color: colors.primary }]}>+ Özel Tesbihat Ekle</Text>
        </TouchableOpacity>

        {customs.length > 0 && (
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            Özel tesbihatı silmek için kartı uzun basın
          </Text>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>

      <AddCustomModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        onSave={addCustom}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  statsCard: {
    margin: 16,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  statItem: { alignItems: 'center', minWidth: 72 },
  statNum: { fontSize: 32, fontWeight: '800' },
  statLabel: { fontSize: 11, marginTop: 2 },
  divider: { width: 1, height: 56, marginHorizontal: 8 },
  weekWrap: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 56 },
  barCol: { alignItems: 'center', flex: 1 },
  barTrack: { width: 8, height: 44, borderRadius: 4, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', borderRadius: 4 },
  barDay: { fontSize: 9, marginTop: 3 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, marginLeft: 20, marginBottom: 8, marginTop: 4 },
  card: {
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  cardInfo: { flex: 1, marginRight: 12 },
  cardArabic: { fontSize: 20, lineHeight: 32, marginBottom: 2 },
  cardName: { fontSize: 16, fontWeight: '700' },
  cardTranslit: { fontSize: 12, fontStyle: 'italic', marginTop: 2 },
  cardRight: { alignItems: 'flex-end', justifyContent: 'center' },
  cardCount: { fontSize: 28, fontWeight: '800', lineHeight: 32 },
  cardTarget: { fontSize: 13 },
  lapBadge: { marginTop: 4, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 1 },
  lapText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  progressTrack: { height: 4, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  addBtn: {
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    paddingVertical: 14,
    alignItems: 'center',
  },
  addBtnText: { fontSize: 15, fontWeight: '600' },
  hint: { textAlign: 'center', fontSize: 12, marginTop: 10, marginHorizontal: 16 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000055' },
  modalBox: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, textAlign: 'center' },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 12, fontSize: 15 },
  arabicInput: { fontSize: 18, lineHeight: 28 },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  modalBtn: { flex: 1, borderWidth: 1, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  modalBtnPrimary: { borderWidth: 0 },
});
