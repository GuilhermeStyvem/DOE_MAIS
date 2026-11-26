import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "doe-plus.access-token";

export async function getAccessToken() {
  if (Platform.OS === "web") return AsyncStorage.getItem(TOKEN_KEY);
  const SecureStore = await import("expo-secure-store");
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function saveAccessToken(token: string) {
  if (Platform.OS === "web") await AsyncStorage.setItem(TOKEN_KEY, token);
  else {
    const SecureStore = await import("expo-secure-store");
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  }
}

export async function clearAccessToken() {
  if (Platform.OS === "web") await AsyncStorage.removeItem(TOKEN_KEY);
  else {
    const SecureStore = await import("expo-secure-store");
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }
}
