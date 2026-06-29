import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { RadioStation, RADIO_STATIONS } from '@/data/radioStations';
import {
  setupPlayer,
  playStation,
  togglePlayback,
  stopPlayer,
  skipToNext,
  skipToPrev,
} from '@/services/audio/trackPlayerService';
import { State as StubState } from '@/lib/trackPlayerStub';

// Lazy-load TrackPlayer hooks — same pattern as trackPlayerService.
// Static import would crash with TurboModule parse error on New Architecture.
function getTPHooks(): { usePlaybackState: any; State: any } | null {
  try {
    const TP = require('react-native-track-player');
    if (TP && TP.usePlaybackState && TP.State) {
      return { usePlaybackState: TP.usePlaybackState, State: TP.State };
    }
    return null;
  } catch {
    return null;
  }
}

const tpHooks = getTPHooks();

// Use stub State values as fallback when tpHooks is null
const StatePlaying = tpHooks?.State?.Playing ?? StubState.Playing;
const StateBuffering = tpHooks?.State?.Buffering ?? StubState.Buffering;
const StateLoading = tpHooks?.State?.Loading ?? StubState.Loading;
const StateConnecting = tpHooks?.State?.Connecting ?? StubState.Connecting;

// Safe wrapper — returns stub state when TrackPlayer unavailable.
function usePlaybackStateSafe() {
  if (!tpHooks) {
    return { state: StubState.None };
  }
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return tpHooks.usePlaybackState();
  } catch {
    return { state: StubState.None };
  }
}

export function useRadioPlayer() {
  const { t } = useTranslation();
  const playbackState = usePlaybackStateSafe();
  const [ready, setReady] = useState(false);
  const [currentStation, setCurrentStation] = useState<RadioStation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isPlaying = playbackState.state === StatePlaying;
  const isBuffering =
    playbackState.state === StateBuffering ||
    playbackState.state === StateLoading ||
    playbackState.state === StateConnecting;

  useEffect(() => {
    setupPlayer()
      .then(ok => setReady(ok))
      .catch(() => setReady(false));
  }, []);

  const select = useCallback(async (station: RadioStation) => {
    setError(null);
    try {
      await playStation(station);
      setCurrentStation(station);
    } catch (e: any) {
      setError(e?.message ?? t('errors.radioPlayback'));
    }
  }, []);

  const toggle = useCallback(async () => {
    if (!currentStation) return;
    try {
      await togglePlayback(isPlaying);
    } catch (e: any) {
      setError(e?.message ?? t('errors.radioControl'));
    }
  }, [isPlaying, currentStation]);

  const next = useCallback(async () => {
    if (!currentStation) return;
    const station = await skipToNext(currentStation.id);
    if (station) setCurrentStation(station);
  }, [currentStation]);

  const prev = useCallback(async () => {
    if (!currentStation) return;
    const station = await skipToPrev(currentStation.id);
    if (station) setCurrentStation(station);
  }, [currentStation]);

  const stop = useCallback(async () => {
    await stopPlayer();
    setCurrentStation(null);
  }, []);

  return {
    ready,
    currentStation,
    isPlaying,
    isBuffering,
    error,
    stations: RADIO_STATIONS,
    select,
    toggle,
    next,
    prev,
    stop,
  };
}
