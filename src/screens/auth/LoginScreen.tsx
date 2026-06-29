import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert, Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '@/theme/ThemeContext';
import { signInWithGoogle, signInWithApple } from '@/services/firebase/auth';
import { getUserProfile } from '@/services/firebase/firestore';
import { useAuthStore } from '@/store/authStore';
import { AuthStackParamList } from '@/navigation/AuthNavigator';

type Nav = NativeStackNavigationProp<AuthStackParamList>;

export default function LoginScreen() {
  const { colors, fontScale } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();
  const { setUser, setProfile } = useAuthStore();
  const [loading, setLoading] = useState<'google' | 'apple' | null>(null);

  async function handleGoogle() {
    setLoading('google');
    try {
      const cred = await signInWithGoogle();
      setUser(cred.user);
      let profile = null;
      try {
        profile = await getUserProfile(cred.user.uid);
      } catch {
        // Firestore geçici hata — auth tamam, profil sonra yüklenir
      }
      setProfile(profile);
      if (!profile?.onboardingCompleted) {
        navigation.navigate('Onboarding');
      }
    } catch (e: any) {
      if (e.code !== 'SIGN_IN_CANCELLED') {
        Alert.alert('Hata', e.message ?? 'Giriş başarısız');
      }
    } finally {
      setLoading(null);
    }
  }

  async function handleApple() {
    setLoading('apple');
    try {
      const cred = await signInWithApple();
      setUser(cred.user);
      let profile = null;
      try {
        profile = await getUserProfile(cred.user.uid);
      } catch {
        // Firestore geçici hata — auth tamam, profil sonra yüklenir
      }
      setProfile(profile);
      if (!profile?.onboardingCompleted) {
        navigation.navigate('Onboarding');
      }
    } catch (e: any) {
      if (e.code !== 'ERR_CANCELED') {
        Alert.alert('Hata', e.message ?? 'Giriş başarısız');
      }
    } finally {
      setLoading(null);
    }
  }

  const isLoading = loading !== null;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.top}>
        <Text style={[styles.appName, { color: colors.primary, fontSize: 52 * fontScale }]}>
          ☽
        </Text>
        <Text style={[styles.title, { color: colors.text, fontSize: 34 * fontScale }]}>
          {t('auth.welcome')}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted, fontSize: 16 * fontScale }]}>
          {t('auth.subtitle')}
        </Text>
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={handleGoogle}
          disabled={isLoading}
        >
          {loading === 'google' ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <>
              <Text style={styles.btnIcon}>🇬</Text>
              <Text style={[styles.btnText, { color: colors.text, fontSize: 16 * fontScale }]}>
                {t('auth.signInWithGoogle')}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {Platform.OS === 'ios' && (
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.text, borderColor: colors.text }]}
            onPress={handleApple}
            disabled={isLoading}
          >
            {loading === 'apple' ? (
              <ActivityIndicator color={colors.background} />
            ) : (
              <>
                <Text style={styles.btnIcon}>🍎</Text>
                <Text style={[styles.btnText, { color: colors.background, fontSize: 16 * fontScale }]}>
                  {t('auth.signInWithApple')}
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  top: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  appName: { marginBottom: 16 },
  title: { fontWeight: '900', textAlign: 'center', marginBottom: 12, letterSpacing: -0.5 },
  subtitle: { textAlign: 'center', lineHeight: 22 },
  buttons: { padding: 24, gap: 12 },
  btn: { flexDirection: 'row', padding: 16, borderRadius: 16, alignItems: 'center', gap: 12, borderWidth: 1 },
  btnIcon: { fontSize: 20 },
  btnText: { fontWeight: '600', flex: 1 },
});
