import * as SecureStore from 'expo-secure-store';
import { reinitStorageWithKey } from './mmkv';

const KEY_NAME = 'vakitli_mmkv_key';

export async function initEncryption(): Promise<void> {
  let key = await SecureStore.getItemAsync(KEY_NAME);
  if (!key) {
    // Generate a random 32-byte hex key
    const random = new Uint8Array(32);
    crypto.getRandomValues(random);
    key = Array.from(random)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    await SecureStore.setItemAsync(KEY_NAME, key);
  }
  reinitStorageWithKey(key);
}
