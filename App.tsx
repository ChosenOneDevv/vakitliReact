import './src/global.css';
import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initEncryption } from '@/services/encryption/init';
import { initGoogleSignIn } from '@/services/firebase/auth';
import { configureNotificationHandler } from '@/services/notifications/handler';
import { ThemeProvider } from '@/theme/ThemeContext';
import '@/i18n';
import RootNavigator from '@/navigation/RootNavigator';
import { View, ActivityIndicator } from 'react-native';
import BackgroundImage from '@/components/common/BackgroundImage';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

configureNotificationHandler();

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initEncryption()
      .catch(() => {})
      .then(() => initGoogleSignIn())
      .then(() => setReady(true))
      .catch(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#0a0f0d',
        }}
      >
        <ActivityIndicator size="large" color="#4ade80" />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <ThemeProvider>
            <BackgroundImage>
              <RootNavigator />
            </BackgroundImage>
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
