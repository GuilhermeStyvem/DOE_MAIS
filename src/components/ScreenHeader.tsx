import { useRouter, type Href } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { colors, fonts } from "../constants/theme";

type Props = { title: string; subtitle?: string; showBack?: boolean; fallbackHref?: Href };

export function ScreenHeader({ title, subtitle, showBack = true, fallbackHref = "/app" }: Props) {
  const router = useRouter();
  const back = () => (router.canGoBack() ? router.back() : router.replace(fallbackHref));
  return (
    <View style={{ gap: 6 }}>
      {showBack && (
        <Pressable onPress={back} accessibilityRole="button" style={{ minHeight: 44, justifyContent: "center" }}>
          <Text style={{ color: colors.crimson, fontFamily: fonts.bold }}>← Voltar</Text>
        </Pressable>
      )}
      <Text accessibilityRole="header" style={{ color: colors.ink, fontFamily: fonts.serif, fontSize: 32 }}>{title}</Text>
      {subtitle ? <Text style={{ color: colors.muted, fontFamily: fonts.regular }}>{subtitle}</Text> : null}
    </View>
  );
}
