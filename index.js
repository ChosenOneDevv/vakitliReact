import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);

// react-native-track-player native modülü linklendikten sonra etkinleşir.
try {
  const TrackPlayer = require('react-native-track-player').default;
  if (TrackPlayer && TrackPlayer.registerPlaybackService) {
    TrackPlayer.registerPlaybackService(
      () => require('./src/services/audio/playbackService')
    );
  }
} catch (_) {}
