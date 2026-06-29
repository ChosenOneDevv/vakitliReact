// Stub — react-native-track-player kurulu değilken devreye girer.
// `npm install react-native-track-player && npx pod-install` sonrası metro.config.js'deki
// extraNodeModules satırı kaldırılabilir; gerçek paket öncelik alır.

export const State = {
  None: 'none',
  Ready: 'ready',
  Playing: 'playing',
  Paused: 'paused',
  Stopped: 'stopped',
  Buffering: 'buffering',
  Loading: 'loading',
  Connecting: 'connecting',
  Error: 'error',
} as const;

export const Event = {
  RemotePlay: 'remote-play',
  RemotePause: 'remote-pause',
  RemoteStop: 'remote-stop',
  RemoteNext: 'remote-next',
  RemotePrevious: 'remote-previous',
} as const;

export const Capability = {
  Play: 'play',
  Pause: 'pause',
  Stop: 'stop',
  SkipToNext: 'skip-to-next',
  SkipToPrevious: 'skip-to-previous',
} as const;

export const RepeatMode = { Off: 0, Track: 1, Queue: 2 } as const;

export const AppKilledPlaybackBehavior = {
  ContinuePlayback: 0,
  StopPlaybackAndRemoveNotification: 1,
} as const;

export function usePlaybackState() {
  return { state: State.None };
}

export function useProgress() {
  return { position: 0, duration: 0, buffered: 0 };
}

const TrackPlayer = {
  setupPlayer: async () => {},
  updateOptions: async () => {},
  setRepeatMode: async () => {},
  add: async () => {},
  reset: async () => {},
  play: async () => {},
  pause: async () => {},
  stop: async () => {},
  skipToNext: async () => {},
  skipToPrevious: async () => {},
  getState: async () => State.None,
  registerPlaybackService: (_: () => any) => {},
  addEventListener: (_: string, __: () => void) => ({ remove: () => {} }),
};

export default TrackPlayer;
