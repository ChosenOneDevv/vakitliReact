import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableWithoutFeedback,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import type { TasbihStackParamList } from '@/navigation/TasbihNavigator';
import { useTasbihCounter } from '@/hooks/useTasbih';
import { useTheme } from '@/theme/ThemeContext';

type Route = RouteProp<TasbihStackParamList, 'TasbihCounter'>;

export default function TasbihCounterScreen() {
  const { params } = useRoute<Route>();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { item, count, target, targetReached, tap, reset } = useTasbihCounter(params.tasbihId);

  const progress = Math.min(count / target, 1);
  const laps = Math.floor(count / target);

  const handleBack = useCallback(() => navigation.goBack(), [navigation]);

  if (!item) return null;

  return (
    <TouchableWithoutFeedback onPress={tap}>
      <View style={[styles.root, { backgroundColor: targetReached ? colors.primary + '22' : colors.background }]}>
        <StatusBar barStyle="light-content" />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} hitSlop={{ top: 12, left: 12, bottom: 12, right: 12 }}>
            <Text style={[styles.backBtn, { color: colors.primary }]}>‹ Geri</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={reset} hitSlop={{ top: 12, left: 12, bottom: 12, right: 12 }}>
            <Text style={[styles.resetBtn, { color: colors.textSecondary }]}>Sıfırla</Text>
          </TouchableOpacity>
        </View>

        {/* Arabic + Name */}
        <View style={styles.textBlock}>
          <Text style={[styles.arabic, { color: colors.text }]}>{item.arabicText}</Text>
          <Text style={[styles.name, { color: colors.primary }]}>{item.nameTr}</Text>
          {item.transliteration ? (
            <Text style={[styles.transliteration, { color: colors.textSecondary }]}>{item.transliteration}</Text>
          ) : null}
        </View>

        {/* Counter circle */}
        <View style={styles.counterWrap}>
          <View style={[
            styles.counterCircle,
            { borderColor: targetReached ? colors.primary : colors.border, backgroundColor: colors.surface },
          ]}>
            <Text style={[styles.countNum, { color: targetReached ? colors.primary : colors.text }]}>
              {count % target === 0 && count > 0 ? target : count % target}
            </Text>
            <Text style={[styles.targetLabel, { color: colors.textSecondary }]}>/ {target}</Text>
          </View>
          {laps > 0 && (
            <View style={[styles.lapBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.lapText}>{laps}×</Text>
            </View>
          )}
        </View>

        {/* Progress bar */}
        <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.progressFill,
              { width: `${progress * 100}%` as any, backgroundColor: colors.primary },
            ]}
          />
        </View>

        {targetReached && (
          <Text style={[styles.reachedMsg, { color: colors.primary }]}>
            ✓ Hedef tamamlandı! Dokunmaya devam edebilirsiniz.
          </Text>
        )}

        <Text style={[styles.tapHint, { color: colors.textSecondary }]}>
          Saymak için ekrana dokunun
        </Text>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 56,
    paddingBottom: 16,
  },
  backBtn: { fontSize: 18, fontWeight: '600' },
  resetBtn: { fontSize: 15 },
  textBlock: { alignItems: 'center', marginTop: 12, marginBottom: 40 },
  arabic: { fontSize: 30, fontFamily: 'System', textAlign: 'center', lineHeight: 52, marginBottom: 8 },
  name: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  transliteration: { fontSize: 14, fontStyle: 'italic' },
  counterWrap: { alignItems: 'center', marginBottom: 32 },
  counterCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countNum: { fontSize: 68, fontWeight: '800', lineHeight: 80 },
  targetLabel: { fontSize: 16, marginTop: -8 },
  lapBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  lapText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginHorizontal: 8,
    marginBottom: 16,
  },
  progressFill: { height: '100%', borderRadius: 3 },
  reachedMsg: { textAlign: 'center', fontSize: 14, fontWeight: '600', marginBottom: 12 },
  tapHint: { textAlign: 'center', fontSize: 13, position: 'absolute', bottom: 40, alignSelf: 'center' },
});
