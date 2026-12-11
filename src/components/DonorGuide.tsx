import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { colors, fonts } from "../constants/theme";
import { GUIDE } from "../lib/donorGuideData";

type Tab = keyof typeof GUIDE;

export function DonorGuide() {
  const [tab, setTab] = useState<Tab>("Passo a passo");
  const [open, setOpen] = useState<string | null>(null);
  return (
    <View style={{ paddingHorizontal: 20, paddingVertical: 24, gap: 12 }}>
      <Text accessibilityRole="header" style={{ fontFamily: fonts.serif, fontSize: 28, color: colors.ink }}>Guia do doador</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {(Object.keys(GUIDE) as Tab[]).map((name) => (
          <Pressable key={name} accessibilityRole="tab" accessibilityState={{ selected: tab === name }} onPress={() => setTab(name)} style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 16, borderRadius: 22, backgroundColor: tab === name ? colors.crimson : colors.blush }}>
            <Text style={{ fontFamily: fonts.extrabold, color: tab === name ? colors.white : colors.crimson }}>{name}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {GUIDE[tab].map(([title, body]) => (
        <Pressable key={title} accessibilityRole="button" accessibilityState={{ expanded: open === title }} onPress={() => setOpen(open === title ? null : title)} style={{ backgroundColor: colors.inputBg, borderWidth: 1, borderColor: colors.line, borderRadius: 20, borderBottomLeftRadius: 7, padding: 16, gap: 8 }}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Text style={{ flex: 1, fontFamily: fonts.bold, color: colors.ink }}>{title}</Text>
            <Feather name={open === title ? "chevron-up" : "chevron-down"} size={18} color={colors.crimson} />
          </View>
          {open === title && <Text style={{ fontFamily: fonts.regular, color: colors.muted, lineHeight: 22 }}>{body}</Text>}
        </Pressable>
      ))}
      <Text style={{ fontFamily: fonts.regular, color: colors.muted, fontSize: 12 }}>Conteúdo informativo. O DOE+ não avalia aptidão médica: a liberação ocorre só na triagem presencial.</Text>
    </View>
  );
}
