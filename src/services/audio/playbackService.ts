// Registered in index.js via TrackPlayer.registerPlaybackService().
// Lazy require — avoid static import crash when New Architecture is enabled.
module.exports = async function () {
  try {
    const TP = require('react-native-track-player');
    const TrackPlayer = TP.default ?? TP;
    const { Event } = TP;
    if (!TrackPlayer?.addEventListener || !Event) return;

    TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play());
    TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
    TrackPlayer.addEventListener(Event.RemoteStop, () => TrackPlayer.stop());
    TrackPlayer.addEventListener(Event.RemoteNext, () => TrackPlayer.skipToNext());
    TrackPlayer.addEventListener(Event.RemotePrevious, () => TrackPlayer.skipToPrevious());
  } catch {
    // TrackPlayer unavailable — New Architecture TurboModule conflict
  }
};
