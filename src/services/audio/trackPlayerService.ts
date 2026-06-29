import { RADIO_STATIONS, RadioStation } from '@/data/radioStations';

// Lazy-load TrackPlayer so a TurboModule parse error (New Arch + old library)
// doesn't crash the whole app — it just makes the radio screen unavailable.
function getTP(): any {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('react-native-track-player').default;
  } catch {
    return null;
  }
}

let isSetup = false;

export async function setupPlayer(): Promise<boolean> {
  if (isSetup) return true;
  try {
    const TP = getTP();
    if (!TP) return false;

    await TP.setupPlayer({ maxCacheSize: 1024 * 5 });
    await TP.updateOptions({
      android: { appKilledPlaybackBehavior: 1 },
      ios: { interruptionMode: 1 },
      capabilities: [0, 1, 2, 3, 4], // Play,Pause,Stop,SkipNext,SkipPrev
      compactCapabilities: [0, 1, 2],
      progressUpdateEventInterval: 2,
      stopWithApp: false,
    });
    await TP.setRepeatMode(2);
    isSetup = true;
    return true;
  } catch {
    isSetup = false;
    return false;
  }
}

export function stationToTrack(station: RadioStation) {
  return {
    id: station.id,
    url: station.streamUrl,
    title: station.nameTr,
    artist: station.countryTr,
    artwork: undefined, // use emoji in UI
    isLiveStream: true,
  };
}

export async function playStation(station: RadioStation): Promise<void> {
  const TP = getTP();
  if (!TP) return;
  try {
    await TP.reset();
    const track = stationToTrack(station);
    await TP.add(track);
    await TP.play();
  } catch {
    // TrackPlayer unavailable or failed - fail silently
  }
}

export async function togglePlayback(isPlaying: boolean): Promise<void> {
  const TP = getTP();
  if (!TP) return;
  try {
    if (isPlaying) {
      await TP.pause();
    } else {
      await TP.play();
    }
  } catch {
    // TrackPlayer unavailable or failed - fail silently
  }
}

export async function stopPlayer(): Promise<void> {
  const TP = getTP();
  if (!TP) return;
  try {
    await TP.stop();
    await TP.reset();
  } catch {
    // TrackPlayer unavailable or failed - fail silently
  }
}

export async function skipToNext(currentId: string): Promise<RadioStation | null> {
  try {
    const idx = RADIO_STATIONS.findIndex(s => s.id === currentId);
    const next = RADIO_STATIONS[(idx + 1) % RADIO_STATIONS.length];
    await playStation(next);
    return next;
  } catch {
    return null;
  }
}

export async function skipToPrev(currentId: string): Promise<RadioStation | null> {
  try {
    const idx = RADIO_STATIONS.findIndex(s => s.id === currentId);
    const prev = RADIO_STATIONS[(idx - 1 + RADIO_STATIONS.length) % RADIO_STATIONS.length];
    await playStation(prev);
    return prev;
  } catch {
    return null;
  }
}
