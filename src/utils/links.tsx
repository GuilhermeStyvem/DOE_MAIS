import { Alert, Linking } from "react-native";

/** Número do atendimento (formato internacional, sem símbolos). */
export const WHATSAPP_URL = "https://wa.me/5561981379396";

/** Monta a URL de busca do Google Maps (abre o app de mapas no celular). */
export const buildMapsSearchUrl = (query: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

/** Abre uma URL externa com tratamento de erro. */
export async function openExternal(url: string): Promise<void> {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert("Ops", "Não foi possível abrir o link neste dispositivo.");
  }
}
