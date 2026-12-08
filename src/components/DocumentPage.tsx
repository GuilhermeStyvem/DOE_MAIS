import { Link } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../constants/theme";

export interface DocumentSection {
  title: string;
  body: string;
}

export default function DocumentPage({ title, intro, sections }: { title: string; intro: string; sections: DocumentSection[] }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={styles.page} contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 16) + 32 }]}>
      <Link href="/" asChild>
        <Pressable accessibilityRole="link" style={styles.back}><Text style={styles.backText}>← Início</Text></Pressable>
      </Link>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.intro}>{intro}</Text>
      {sections.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <Text style={styles.body}>{section.body}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 24, paddingTop: 48, paddingBottom: 48 },
  back: { alignSelf: "flex-start", marginBottom: 28, paddingVertical: 8 },
  backText: { color: colors.crimson, fontFamily: fonts.bold, fontSize: 13 },
  title: { color: colors.ink, fontFamily: fonts.serif, fontSize: 34, lineHeight: 40 },
  intro: { marginTop: 14, marginBottom: 24, color: colors.muted, fontFamily: fonts.regular, fontSize: 14, lineHeight: 22 },
  section: { marginBottom: 20, padding: 18, borderWidth: 1, borderColor: colors.line, borderRadius: 16, backgroundColor: colors.inputBg },
  sectionTitle: { marginBottom: 8, color: colors.ink, fontFamily: fonts.bold, fontSize: 15 },
  body: { color: colors.muted, fontFamily: fonts.regular, fontSize: 13, lineHeight: 21 },
});
