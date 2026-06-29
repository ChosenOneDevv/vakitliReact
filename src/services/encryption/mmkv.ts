import { createMMKV, type MMKV } from 'react-native-mmkv';

let _encryptionKey = 'vakitli-default-key';

export function setEncryptionKey(key: string) {
  _encryptionKey = key;
}

export let storage: MMKV = createMMKV({
  id: 'vakitli-storage',
  encryptionKey: _encryptionKey,
});

// Separate store for women's section — never synced to Firebase
export let privateStorage: MMKV = createMMKV({
  id: 'vakitli-private',
  encryptionKey: _encryptionKey,
});

export function reinitStorageWithKey(key: string) {
  _encryptionKey = key;
  storage = createMMKV({ id: 'vakitli-storage', encryptionKey: key });
  privateStorage = createMMKV({ id: 'vakitli-private', encryptionKey: key });
}
