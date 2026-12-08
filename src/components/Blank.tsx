import { Stack } from "expo-router";
import { View } from "react-native";
import { colors } from "../constants/theme";

// Página em branco: ainda não existe tela para esta URL.
export default function Blank() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
    </View>
  );
}
