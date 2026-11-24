import { Stack } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../constants/theme";

// Equivalente do global-error.tsx da versão web.
export default function ErrorScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={styles.page}>
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={styles.brand}>DOE+</Text>
      <Text style={styles.kicker}>ALGO SAIU DO RITMO</Text>
      <Text style={styles.title}>Vamos tentar mais uma vez?</Text>
      <Text style={styles.text}>Não foi possível carregar esta parte do aplicativo.</Text>
      <Pressable style={styles.button} onPress={onRetry} accessibilityRole="button">
        <Text style={styles.buttonText}>Tentar novamente</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: colors.bg,
  },
  brand: { color: colors.crimson, fontFamily: fonts.serif, fontSize: 25 },
  kicker: {
    marginTop: 35,
    marginBottom: 8,
    color: "#A17676",
    fontFamily: fonts.extrabold,
    fontSize: 11,
    letterSpacing: 1.5,
  },
  title: { color: colors.dark, fontFamily: fonts.serif, fontSize: 38, textAlign: "center" },
  text: { marginTop: 8, color: colors.mutedSoft, fontFamily: fonts.regular, fontSize: 13, textAlign: "center" },
  button: {
    marginTop: 15,
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: colors.crimson,
  },
  buttonText: { color: colors.white, fontFamily: fonts.extrabold, fontSize: 12 },
});
