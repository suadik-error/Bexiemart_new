import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const isBrowser = typeof window !== "undefined";
const isWeb = Platform.OS === "web";
const canUseLocalStorage = isWeb && isBrowser;
const hasSecureStore =
  typeof SecureStore.getItemAsync === "function" &&
  typeof SecureStore.setItemAsync === "function" &&
  typeof SecureStore.deleteItemAsync === "function";

async function getItem(key: string): Promise<string | null> {
  if (isWeb) {
    return canUseLocalStorage ? window.localStorage.getItem(key) : null;
  }

  if (hasSecureStore) {
    return SecureStore.getItemAsync(key);
  }

  return null;
}

async function setItem(key: string, value: string): Promise<void> {
  if (isWeb) {
    if (canUseLocalStorage) {
      window.localStorage.setItem(key, value);
    }
    return;
  }

  if (hasSecureStore) {
    await SecureStore.setItemAsync(key, value);
  }
}

async function deleteItem(key: string): Promise<void> {
  if (isWeb) {
    if (canUseLocalStorage) {
      window.localStorage.removeItem(key);
    }
    return;
  }

  if (hasSecureStore) {
    await SecureStore.deleteItemAsync(key);
  }
}

const storage = {
  getItem,
  setItem,
  deleteItem,
  async getJson<T>(key: string): Promise<T | null> {
    const raw = await getItem(key);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  setJson(key: string, value: unknown) {
    return setItem(key, JSON.stringify(value));
  },
};

export default storage;
