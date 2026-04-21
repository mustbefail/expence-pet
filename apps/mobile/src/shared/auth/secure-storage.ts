import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const PREFIX = 'ep_secure_';

// expo-secure-store has no web implementation — fall back to localStorage on web.
export const secureStorage = {
  getItemAsync: (key: string): Promise<string | null> => {
    if (Platform.OS === 'web') {
      return Promise.resolve(localStorage.getItem(PREFIX + key));
    }
    return SecureStore.getItemAsync(key);
  },
  setItemAsync: (key: string, value: string): Promise<void> => {
    if (Platform.OS === 'web') {
      localStorage.setItem(PREFIX + key, value);
      return Promise.resolve();
    }
    return SecureStore.setItemAsync(key, value);
  },
  deleteItemAsync: (key: string): Promise<void> => {
    if (Platform.OS === 'web') {
      localStorage.removeItem(PREFIX + key);
      return Promise.resolve();
    }
    return SecureStore.deleteItemAsync(key);
  },
};
