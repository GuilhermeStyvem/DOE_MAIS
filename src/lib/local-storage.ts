import AsyncStorage from "@react-native-async-storage/async-storage";

const PREFIX = "doe-plus.v1.";

export const LOCAL_KEYS = {
  accounts: `${PREFIX}accounts`,
  sessionUser: `${PREFIX}session-user`,
};

export async function readLocal<T>(key: string, fallback: T): Promise<T> {
  const value = await AsyncStorage.getItem(key);
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function writeLocal<T>(key: string, value: T) {
  return AsyncStorage.setItem(key, JSON.stringify(value));
}

export function removeLocal(key: string) {
  return AsyncStorage.removeItem(key);
}

export function userStorageKey(email: string, section: string) {
  return `${PREFIX}${section}.${encodeURIComponent(email.trim().toLowerCase())}`;
}
