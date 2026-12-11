import { Feather } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts } from "../constants/theme";

type BackButtonProps = { fallbackHref?: Href; color?: string };

export default function BackButton({ fallbackHref = "/login", color = colors.crimson }: BackButtonProps) {
  const router = useRouter();

  function handleBack() {
    if (router.canGoBack()) router.back();
    else router.replace(fallbackHref);
  }

  return (
    <Pressable onPress={handleBack} accessibilityRole="button" accessibilityLabel="Voltar" style={styles.button}>
      <Feather name="arrow-left" size={18} color={color} />
      <Text style={[styles.text, { color }]}>Voltar</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 44, minWidth: 44, flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start" },
  text: { color: colors.crimson, fontFamily: fonts.bold, fontSize: 14 },
});
