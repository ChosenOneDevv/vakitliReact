import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import * as AppleAuthentication from 'expo-apple-authentication';
import firestore from '@react-native-firebase/firestore';
import { UserProfile } from '@/types/user';

export function initGoogleSignIn() {
  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  });
}

export async function signInWithGoogle(): Promise<FirebaseAuthTypes.UserCredential> {
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const response = await GoogleSignin.signIn();
  if (response.type !== 'success') {
    throw Object.assign(new Error('Sign-in cancelled'), { code: 'SIGN_IN_CANCELLED' });
  }
  const { idToken } = response.data;
  if (!idToken) {
    throw new Error('Google idToken missing — check webClientId in Firebase Console');
  }
  const credential = auth.GoogleAuthProvider.credential(idToken);
  return auth().signInWithCredential(credential);
}

export async function signInWithApple(): Promise<FirebaseAuthTypes.UserCredential> {
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
  });
  const { identityToken } = credential;
  if (!identityToken) throw new Error('Apple identity token missing');
  const appleCredential = auth.AppleAuthProvider.credential(identityToken);
  return auth().signInWithCredential(appleCredential);
}

export async function signOut(): Promise<void> {
  await auth().signOut();
  await GoogleSignin.signOut().catch(() => {});
}

export async function deleteAccount(): Promise<void> {
  const user = auth().currentUser;
  if (!user) return;
  await firestore().collection('users').doc(user.uid).delete();
  await user.delete();
}

export function onAuthStateChanged(
  cb: (user: FirebaseAuthTypes.User | null) => void,
): () => void {
  return auth().onAuthStateChanged(cb);
}
