import React from 'react';
import {
  View, Text, TouchableOpacity, FlatList,
  StyleSheet, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeContext';
import { useRadioPlayer } from '@/hooks/useRadioPlayer';
import { RadioStation } from '@/data/radioStations';

export default function QuranRadioScreen() {
  const { colors, fontScale } = useTheme();
  const { i18n } = useTranslation();
  const lang = i18n.language as 'tr' | 'en';

  const {
    currentStation,
    isPlaying,
    isBuffering,
    error,
    stations,
    select,
    toggle,
    next,
    prev,
    stop,
    ready,
  } = useRadioPlayer();

  function renderStation({ item }: { item: RadioStation }) {
    const active = currentStation?.id === item.id;
    return (
      <TouchableOpacity
        style={[
          styles.stationRow,
          {
            backgroundColor: active ? colors.primary + '15' : colors.surface,
            borderColor: active ? colors.primary : colors.border,
          },
        ]}
        onPress={() => select(item)}
        activeOpacity={0.75}
      >
        <Text style={{ fontSize: 30 }}>{item.flag}</Text>
        <View style={styles.stationInfo}>
          <Text style={[styles.stationName, { color: colors.text, fontSize: 15 * fontScale }]}>
            {lang === 'tr' ? item.nameTr : item.nameEn}
          </Text>
          <Text style={[styles.stationCountry, { color: colors.textMuted, fontSize: 12 * fontScale }]}>
            {lang === 'tr' ? item.countryTr : item.countryEn}
          </Text>
        </View>
        {active && (
          <View style={[styles.liveTag, { backgroundColor: colors.primary }]}>
            <Text style={[styles.liveText, { fontSize: 10 * fontScale }]}>
              {isBuffering ? '⏳' : isPlaying ? '▶ LIVE' : '⏸'}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>

      {/* Player card — shown when a station is selected */}
      {currentStation ? (
        <View style={[styles.playerCard, { backgroundColor: colors.primary }]}>
          {/* Station info */}
          <View style={styles.playerInfo}>
            <Text style={{ fontSize: 32 }}>{currentStation.artwork}</Text>
            <View style={styles.playerText}>
              <Text style={[styles.playerName, { fontSize: 16 * fontScale }]} numberOfLines={1}>
                {lang === 'tr' ? currentStation.nameTr : currentStation.nameEn}
              </Text>
              <Text style={[styles.playerCountry, { fontSize: 12 * fontScale }]}>
                {lang === 'tr' ? currentStation.countryTr : currentStation.countryEn}
                {' · '}
                {isBuffering
                  ? (lang === 'tr' ? 'Bağlanıyor...' : 'Connecting...')
                  : isPlaying
                  ? (lang === 'tr' ? 'Canlı Yayın' : 'Live Stream')
                  : (lang === 'tr' ? 'Duraklatıldı' : 'Paused')}
              </Text>
            </View>
          </View>

          {/* Controls */}
          <View style={styles.controls}>
            <TouchableOpacity style={styles.ctrlBtn} onPress={prev}>
              <Text style={styles.ctrlIcon}>⏮</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.ctrlBtnMain, { backgroundColor: 'rgba(255,255,255,0.2)' }]} onPress={toggle}>
              {isBuffering ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={[styles.ctrlIcon, { fontSize: 26 }]}>{isPlaying ? '⏸' : '▶'}</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.ctrlBtn} onPress={next}>
              <Text style={styles.ctrlIcon}>⏭</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.ctrlBtn} onPress={stop}>
              <Text style={styles.ctrlIcon}>⏹</Text>
            </TouchableOpacity>
          </View>

          {/* Buffering bar */}
          {isBuffering && (
            <View style={[styles.bufferBar, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
              <View style={[styles.bufferFill, { backgroundColor: 'rgba(255,255,255,0.6)' }]} />
            </View>
          )}
        </View>
      ) : (
        /* Idle state */
        <View style={[styles.idleCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={{ fontSize: 40, textAlign: 'center' }}>📻</Text>
          <Text style={[styles.idleText, { color: colors.textMuted, fontSize: 14 * fontScale }]}>
            {lang === 'tr'
              ? 'Bir istasyona dokunarak yayını başlatın'
              : 'Tap a station to start streaming'}
          </Text>
        </View>
      )}

      {/* Error */}
      {error && (
        <View style={[styles.errorBanner, { backgroundColor: '#fee2e2', borderColor: '#fca5a5' }]}>
          <Text style={{ color: '#dc2626', fontSize: 13 * fontScale }}>⚠️ {error}</Text>
        </View>
      )}

      {/* Station list */}
      <Text style={[styles.listHeader, { color: colors.textMuted, fontSize: 12 * fontScale }]}>
        {lang === 'tr' ? 'YAYINLAR' : 'STATIONS'}
      </Text>
      <FlatList
        data={stations}
        keyExtractor={item => item.id}
        renderItem={renderStation}
        contentContainerStyle={styles.list}
        getItemLayout={(_, index) => ({ length: 76, offset: 76 * index, index })}
        showsVerticalScrollIndicator={false}
      />

      {!ready && (
        <View style={[styles.overlay, { backgroundColor: colors.background }]}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={[{ color: colors.textMuted, fontSize: 14 * fontScale, marginTop: 12 }]}>
            {lang === 'tr' ? 'Oynatıcı hazırlanıyor...' : 'Preparing player...'}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  playerCard: { margin: 16, borderRadius: 18, padding: 16, gap: 14 },
  playerInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  playerText: { flex: 1 },
  playerName: { color: '#fff', fontWeight: '800' },
  playerCountry: { color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 },
  ctrlBtn: { padding: 8 },
  ctrlBtnMain: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  ctrlIcon: { fontSize: 22, color: '#fff' },
  bufferBar: { height: 3, borderRadius: 2, overflow: 'hidden' },
  bufferFill: { height: 3, width: '40%', borderRadius: 2 },
  idleCard: { margin: 16, borderRadius: 16, borderWidth: 1, padding: 20, alignItems: 'center', gap: 10 },
  idleText: { textAlign: 'center', lineHeight: 20 },
  errorBanner: { marginHorizontal: 16, marginBottom: 8, borderRadius: 10, borderWidth: 1, padding: 10 },
  listHeader: { fontWeight: '700', letterSpacing: 0.8, marginHorizontal: 16, marginBottom: 6 },
  list: { paddingHorizontal: 16, gap: 8, paddingBottom: 24 },
  stationRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: 14, borderWidth: 1, padding: 12, height: 68,
  },
  stationInfo: { flex: 1 },
  stationName: { fontWeight: '700' },
  stationCountry: { marginTop: 2 },
  liveTag: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  liveText: { color: '#fff', fontWeight: '700' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
