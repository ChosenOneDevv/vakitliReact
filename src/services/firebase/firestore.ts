import firestore from '@react-native-firebase/firestore';
import { UserProfile } from '@/types/user';
import { PrayerLog, KazaCount } from '@/types/prayer';
import { Favorite } from '@/types/content';

// ── User ──────────────────────────────────────────────────────────────────
export async function createUserProfile(profile: UserProfile): Promise<void> {
  await firestore().collection('users').doc(profile.uid).set(profile, { merge: true });
}

export async function getUserProfile(uid: string, retries = 3): Promise<UserProfile | null> {
  for (let i = 0; i < retries; i++) {
    try {
      const doc = await firestore().collection('users').doc(uid).get();
      const data = doc.data();
      return data ? (data as UserProfile) : null;
    } catch (e: any) {
      if (e?.code === 'firestore/unavailable' && i < retries - 1) {
        await new Promise(r => setTimeout(r, 500 * 2 ** i));
        continue;
      }
      throw e;
    }
  }
  return null;
}

export async function updateUserProfile(uid: string, partial: Partial<UserProfile>): Promise<void> {
  await firestore().collection('users').doc(uid).update(partial);
}

// ── Prayer Logs ────────────────────────────────────────────────────────────
export async function savePrayerLog(uid: string, log: PrayerLog): Promise<void> {
  await firestore()
    .collection('users')
    .doc(uid)
    .collection('prayerLogs')
    .doc(log.date)
    .set(log, { merge: true });
}

export async function getPrayerLog(uid: string, date: string): Promise<PrayerLog | null> {
  const doc = await firestore()
    .collection('users')
    .doc(uid)
    .collection('prayerLogs')
    .doc(date)
    .get();
  const data = doc.data();
  return data ? (data as PrayerLog) : null;
}

export async function getPrayerLogs(
  uid: string,
  startDate: string,
  endDate: string,
): Promise<PrayerLog[]> {
  const snap = await firestore()
    .collection('users')
    .doc(uid)
    .collection('prayerLogs')
    .where('date', '>=', startDate)
    .where('date', '<=', endDate)
    .orderBy('date', 'desc')
    .get();
  return snap.docs.map(d => d.data() as PrayerLog);
}

// ── Kaza Tracking ─────────────────────────────────────────────────────────
export async function getKazaCount(uid: string): Promise<KazaCount | null> {
  const doc = await firestore()
    .collection('users')
    .doc(uid)
    .collection('kazaTracking')
    .doc('summary')
    .get();
  const data = doc.data();
  return data ? (data as KazaCount) : null;
}

export async function updateKazaCount(uid: string, kaza: Partial<KazaCount>): Promise<void> {
  await firestore()
    .collection('users')
    .doc(uid)
    .collection('kazaTracking')
    .doc('summary')
    .set(kaza, { merge: true });
}

// ── Favorites ─────────────────────────────────────────────────────────────
export async function addFavorite(uid: string, favorite: Favorite): Promise<void> {
  await firestore()
    .collection('users')
    .doc(uid)
    .collection('favorites')
    .doc(favorite.id)
    .set(favorite);
}

export async function removeFavorite(uid: string, favoriteId: string): Promise<void> {
  await firestore()
    .collection('users')
    .doc(uid)
    .collection('favorites')
    .doc(favoriteId)
    .delete();
}

export async function getFavorites(uid: string): Promise<Favorite[]> {
  const snap = await firestore()
    .collection('users')
    .doc(uid)
    .collection('favorites')
    .orderBy('savedAt', 'desc')
    .get();
  return snap.docs.map(d => d.data() as Favorite);
}
