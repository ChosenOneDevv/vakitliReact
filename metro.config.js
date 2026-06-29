const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');
const fs = require('fs');

const config = getDefaultConfig(__dirname);

// react-native-track-player kurulu değilse lokal stub'a yönlendir.
// Paketi kurduktan sonra bu bloğu kaldırabilirsin.
const trackPlayerInstalled = fs.existsSync(
  path.join(__dirname, 'node_modules/react-native-track-player/index.js')
);
if (!trackPlayerInstalled) {
  config.resolver = config.resolver ?? {};
  config.resolver.extraNodeModules = {
    ...(config.resolver.extraNodeModules ?? {}),
    'react-native-track-player': path.join(__dirname, 'src/lib/trackPlayerStub.ts'),
  };
}

module.exports = withNativeWind(config, { input: './src/global.css' });
