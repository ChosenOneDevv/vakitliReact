import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Magnetometer } from 'expo-sensors';
import { useTranslation } from 'react-i18next';
import { getQiblaDirection } from '@masaajid/qibla';
import { usePrayerStore } from '@/store/prayerStore';
import { useTheme } from '@/theme/ThemeContext';

type Accuracy = 'high' | 'medium' | 'low';

export default function QiblaScreen() {
  const { colors, fontScale } = useTheme();
  const { t } = useTranslation();
  const { location } = usePrayerStore();

  const [qiblaBearing, setQiblaBearing] = useState<number | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState<Accuracy>('low');
  const [available, setAvailable] = useState(true);

  const rotation = useSharedValue(0);
  const headingRef = useRef(0);
  const recentHeadings = useRef<number[]>([]);

  // Calculate qibla bearing when location available
  useEffect(() => {
    if (!location?.latitude || !location?.longitude) return;
    try {
      const result = getQiblaDirection({ latitude: location.latitude, longitude: location.longitude });
      setQiblaBearing(result.bearing);
      setDistance(result.distance);
    } catch {
      // location out of range
    }
  }, [location]);

  // Magnetometer subscription
  useEffect(() => {
    let sub: ReturnType<typeof Magnetometer.addListener>;

    Magnetometer.isAvailableAsync().then(avail => {
      if (!avail) {
        setAvailable(false);
        return;
      }
      Magnetometer.setUpdateInterval(100);
      sub = Magnetometer.addListener(({ x, y }) => {
        const angle = Math.atan2(y, x) * (180 / Math.PI);
        const heading = (angle + 360) % 360;
        headingRef.current = heading;

        // Track recent readings for accuracy
        recentHeadings.current = [...recentHeadings.current.slice(-9), heading];
        if (recentHeadings.current.length >= 5) {
          const avg = recentHeadings.current.reduce((a, b) => a + b, 0) / recentHeadings.current.length;
          const variance = recentHeadings.current.reduce((sum, h) => sum + Math.pow(h - avg, 2), 0) / recentHeadings.current.length;
          setAccuracy(variance < 10 ? 'high' : variance < 50 ? 'medium' : 'low');
        }

        if (qiblaBearing !== null) {
          const needleAngle = (qiblaBearing - heading + 360) % 360;
          rotation.value = withTiming(needleAngle, {
            duration: 150,
            easing: Easing.out(Easing.quad),
          });
        }
      });
    });

    return () => sub?.remove();
  }, [qiblaBearing, rotation]);

  const needleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const ACCURACY_COLORS: Record<Accuracy, string> = {
    high: colors.primary,
    medium: '#f59e0b',
    low: colors.error,
  };

  const noLocation = !location?.latitude;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.container}>

        {/* Title */}
        <Text style={[styles.title, { color: colors.text, fontSize: 22 * fontScale }]}>
          {t('qibla.title')}
        </Text>

        {/* Distance */}
        {distance !== null && (
          <Text style={[styles.distance, { color: colors.textMuted, fontSize: 14 * fontScale }]}>
            {t('qibla.distance')}: {Math.round(distance).toLocaleString()} km
          </Text>
        )}

        {/* No location warning */}
        {noLocation && (
          <View style={[styles.warning, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.warningText, { color: colors.textMuted, fontSize: 13 * fontScale }]}>
              📍 Konum bulunamadı. Namaz vakitleri ekranından şehir seçin.
            </Text>
          </View>
        )}

        {/* Compass */}
        <View style={styles.compassWrapper}>
          {/* Compass Ring */}
          <View style={[styles.compassRing, { borderColor: colors.border }]}>

            {/* Cardinal Labels */}
            {(['N', 'E', 'S', 'W'] as const).map((dir, i) => {
              const angle = i * 90;
              const r = 110;
              const rad = (angle - 90) * (Math.PI / 180);
              return (
                <Text
                  key={dir}
                  style={[
                    styles.cardinal,
                    {
                      color: dir === 'N' ? colors.primary : colors.textMuted,
                      fontSize: 13 * fontScale,
                      position: 'absolute',
                      left: 120 + r * Math.cos(rad) - 8,
                      top: 120 + r * Math.sin(rad) - 10,
                    },
                  ]}
                >
                  {dir}
                </Text>
              );
            })}

            {/* Tick marks */}
            {Array.from({ length: 36 }).map((_, i) => {
              const angle = i * 10;
              const rad = (angle - 90) * (Math.PI / 180);
              const inner = i % 9 === 0 ? 88 : 94;
              const outer = 104;
              return (
                <View
                  key={i}
                  style={{
                    position: 'absolute',
                    left: 120 + inner * Math.cos(rad) - 1,
                    top: 120 + inner * Math.sin(rad) - 1,
                    width: 2,
                    height: outer - inner,
                    backgroundColor: i % 9 === 0 ? colors.text : colors.border,
                    transform: [{ rotate: `${angle}deg` }],
                  }}
                />
              );
            })}

            {/* Qibla Needle */}
            <Animated.View style={[styles.needleContainer, needleStyle]}>
              {/* Needle pointing to qibla */}
              <View style={styles.needleUp}>
                <View style={[styles.needleTriangle, { borderBottomColor: colors.primary }]} />
                <View style={[styles.needleShaft, { backgroundColor: colors.primary }]} />
              </View>
              {/* Kaaba icon at center */}
              <Text style={styles.kaabaDot}>🕋</Text>
              {/* Opposite (south) needle */}
              <View style={styles.needleDown}>
                <View style={[styles.needleShaft, { backgroundColor: colors.border }]} />
              </View>
            </Animated.View>

            {/* Center dot */}
            <View style={[styles.centerDot, { backgroundColor: colors.primary }]} />
          </View>
        </View>

        {/* Accuracy */}
        {available ? (
          <View style={styles.accuracyRow}>
            <View style={[styles.accuracyDot, { backgroundColor: ACCURACY_COLORS[accuracy] }]} />
            <Text style={[styles.accuracyText, { color: colors.textMuted, fontSize: 13 * fontScale }]}>
              {t(`qibla.accuracy.${accuracy}`)}
            </Text>
          </View>
        ) : (
          <Text style={[styles.accuracyText, { color: colors.error, fontSize: 13 * fontScale }]}>
            Manyetometre bulunamadı
          </Text>
        )}

        {/* Calibration hint */}
        {accuracy === 'low' && available && (
          <Text style={[styles.calibrate, { color: colors.textMuted, fontSize: 12 * fontScale }]}>
            {t('qibla.calibrate')}
          </Text>
        )}

      </View>
    </SafeAreaView>
  );
}

const COMPASS_SIZE = 240;

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  title: { fontWeight: '900', letterSpacing: -0.5 },
  distance: { fontWeight: '500' },
  warning: { borderRadius: 12, padding: 14, borderWidth: 1 },
  warningText: { textAlign: 'center', lineHeight: 20 },
  compassWrapper: { width: COMPASS_SIZE, height: COMPASS_SIZE, alignItems: 'center', justifyContent: 'center' },
  compassRing: {
    width: COMPASS_SIZE,
    height: COMPASS_SIZE,
    borderRadius: COMPASS_SIZE / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cardinal: { fontWeight: '700' },
  needleContainer: {
    position: 'absolute',
    width: COMPASS_SIZE,
    height: COMPASS_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  needleUp: { alignItems: 'center' },
  needleDown: { alignItems: 'center' },
  needleTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderBottomWidth: 14,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  needleShaft: { width: 3, height: 60 },
  kaabaDot: { fontSize: 20, marginVertical: 2 },
  centerDot: { position: 'absolute', width: 10, height: 10, borderRadius: 5 },
  accuracyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  accuracyDot: { width: 10, height: 10, borderRadius: 5 },
  accuracyText: { fontWeight: '500' },
  calibrate: { textAlign: 'center', lineHeight: 18, paddingHorizontal: 32 },
});
