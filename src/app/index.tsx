import { Link } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { ImageBackground, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Brand from "../components/Brand";
import { colors, fonts } from "../constants/theme";
import { useEffect, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getUnits } from "../lib/units";

const PHOTO =
  "https://images.unsplash.com/photo-1615461066159-fea0960485d5?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=84&w=1100";

const VALUES = [
  { n: "01", text: "Encontre serviços de hemoterapia no Distrito Federal." },
  { n: "02", text: "Escolha uma data e confirme com a unidade." },
  { n: "03", text: "Consulte informações educativas sobre tipos sanguíneos." },
];

export default function Landing() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [unitCount, setUnitCount] = useState<number | null>(null);
  useEffect(() => {
    getUnits().then((units) => setUnitCount(units.length)).catch(() => setUnitCount(null));
  }, []);
  const visualWidth = width - 36;
  const photoWidth = visualWidth * 0.9;
  const photoRadius = photoWidth * 0.48;
  const roseWidth = visualWidth * 0.83;

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        paddingTop: Math.max(insets.top, Platform.OS === "ios" ? 36 : 12),
        paddingBottom: Math.max(insets.bottom, 16) + 24,
      }}
    >
      {/* nav */}
      <View style={styles.nav}>
        <Brand />
        <Link href="/login" asChild>
          <Pressable style={styles.loginPill} accessibilityRole="link">
            <Text style={styles.loginText}>Já tenho conta</Text>
          </Pressable>
        </Link>
      </View>

      {/* hero */}
      <View style={styles.hero}>
        <View style={styles.kickerRow}>
          <View style={styles.kickerRing}>
            <View style={styles.kickerDot} />
          </View>
          <Text style={styles.kicker}>UMA REDE QUE PULSA</Text>
        </View>

        <Text style={styles.h1}>
          Seu tipo pode ser{"\n"}
          <Text style={styles.h1Em}>exatamente</Text> o que{"\n"}alguém precisa.
        </Text>

        <Text style={styles.description}>
          O DOE+ ajuda você a encontrar serviços de hemoterapia no Distrito Federal e a confirmar diretamente com a unidade antes de ir.
        </Text>

        <Link href="/cadastro" asChild>
          <Pressable style={styles.primary} accessibilityRole="link">
            <Text style={styles.primaryText}>Quero fazer parte</Text>
            <Text style={styles.primaryArrow}>→</Text>
          </Pressable>
        </Link>
        <Link href="/login" asChild>
          <Pressable style={styles.secondary} accessibilityRole="link">
            <Text style={styles.secondaryText}>Entrar na minha conta</Text>
          </Pressable>
        </Link>

        <View style={styles.proof}>
          <View style={styles.proofItem}>
          <Text style={styles.proofNumber}>{unitCount === null ? "CNES" : unitCount}</Text>
          <Text style={styles.proofLabel}>serviços no DF</Text>
          </View>
          <View style={styles.proofItem}>
          <Text style={styles.proofNumber}>Perto</Text>
          <Text style={styles.proofLabel}>ordenação por localização</Text>
          </View>
        </View>
      </View>

      {/* visual */}
      <View style={[styles.visual, { width: visualWidth }]}>
        <View
          style={[
            styles.rose,
            {
              width: roseWidth,
              borderTopLeftRadius: roseWidth * 0.5,
              borderTopRightRadius: roseWidth * 0.5,
              borderBottomRightRadius: roseWidth * 0.5,
            },
          ]}
        />
        <ImageBackground
          source={{ uri: PHOTO }}
          accessibilityRole="image"
          accessibilityLabel="Profissional de saúde realizando uma coleta de sangue"
          style={[styles.photo, { width: photoWidth }]}
          imageStyle={{
            borderTopLeftRadius: photoRadius,
            borderTopRightRadius: photoRadius,
            borderBottomRightRadius: photoRadius,
            borderBottomLeftRadius: 12,
          }}
        >
          <LinearGradient
            colors={["rgba(55,10,20,0)", "rgba(55,10,20,0.45)"]}
            locations={[0.45, 1]}
            style={[
              StyleSheet.absoluteFill,
              {
                borderTopLeftRadius: photoRadius,
                borderTopRightRadius: photoRadius,
                borderBottomRightRadius: photoRadius,
                borderBottomLeftRadius: 12,
              },
            ]}
          />
        </ImageBackground>

        <View style={styles.ticket}>
          <Text style={styles.ticketTitle}>FONTE OFICIAL</Text>
          <View style={styles.ticketTypes}>
            {["DF", "CNES"].map((t) => (
              <View key={t} style={styles.ticketChip}>
                <Text style={styles.ticketChipText}>{t}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.ticketFoot}>Serviços de hemoterapia</Text>
        </View>

        <View style={[styles.orbit, styles.orbitOne]} />
        <View style={[styles.orbit, styles.orbitTwo]} />
      </View>

      {/* valores */}
      <View style={styles.values}>
          <Text style={styles.valuesTitle}>INFORMAÇÃO PARA SUA DOAÇÃO</Text>
        {VALUES.map((v) => (
          <View key={v.n} style={styles.valueRow}>
            <Text style={styles.valueNumber}>{v.n}</Text>
            <Text style={styles.valueText}>{v.text}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },

  nav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginHorizontal: 18, paddingTop: 20, paddingBottom: 25 },
  loginPill: { paddingVertical: 10, paddingHorizontal: 17, borderWidth: 1, borderColor: colors.line, borderRadius: 999 },
  loginText: { color: colors.navInk, fontFamily: fonts.extrabold, fontSize: 12 },

  hero: { marginHorizontal: 18, paddingTop: 45, paddingBottom: 55 },
  kickerRow: { flexDirection: "row", alignItems: "center", gap: 3, marginBottom: 20 },
  kickerRing: { width: 17, height: 17, alignItems: "center", justifyContent: "center", borderRadius: 9, backgroundColor: colors.blush },
  kickerDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.crimsonBright },
  kicker: { color: colors.crimson, fontFamily: fonts.extrabold, fontSize: 11, letterSpacing: 1.6 },

  h1: { color: colors.ink, fontFamily: fonts.serif, fontSize: 48, lineHeight: 46, letterSpacing: -1.7 },
  h1Em: { color: "#A5132D", fontFamily: fonts.serifItalic },
  description: { marginVertical: 27, color: colors.muted, fontFamily: fonts.regular, fontSize: 14, lineHeight: 24 },

  primary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
    paddingHorizontal: 18,
    backgroundColor: colors.crimson,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    borderBottomLeftRadius: 5,
    shadowColor: "#710D21",
    shadowOffset: { width: 0, height: 13 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 6,
  },
  primaryText: { color: colors.white, fontFamily: fonts.extrabold, fontSize: 13 },
  primaryArrow: { color: colors.white, fontSize: 18 },
  secondary: { marginTop: 20, alignItems: "center" },
  secondaryText: { color: "#6C5956", fontFamily: fonts.extrabold, fontSize: 12, textDecorationLine: "underline" },

  proof: { flexDirection: "row", justifyContent: "space-between", marginTop: 34 },
  proofItem: { paddingLeft: 13, borderLeftWidth: 1, borderLeftColor: "#D7CAC3" },
  proofNumber: { color: colors.ink, fontFamily: fonts.serif, fontSize: 23 },
  proofLabel: { color: colors.faint, fontFamily: fonts.regular, fontSize: 10 },

  visual: { height: 430, alignSelf: "center", marginBottom: 20 },
  rose: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: "4%",
    backgroundColor: colors.rose,
    borderBottomLeftRadius: 10,
    transform: [{ rotate: "-5deg" }],
  },
  photo: {
    position: "absolute",
    top: 20,
    bottom: 20,
    left: "5%",
    zIndex: 1,
    shadowColor: "#492324",
    shadowOffset: { width: 0, height: 30 },
    shadowOpacity: 0.2,
    shadowRadius: 35,
    elevation: 8,
  },
  ticket: {
    position: "absolute",
    zIndex: 3,
    right: -5,
    bottom: 18,
    width: 205,
    padding: 17,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.45)",
    backgroundColor: "rgba(255,250,247,0.95)",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 6,
    shadowColor: "#311C1C",
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  ticketTitle: { color: "#A17F7F", fontFamily: fonts.extrabold, fontSize: 9, letterSpacing: 1 },
  ticketTypes: { flexDirection: "row", gap: 7, marginTop: 10, marginBottom: 8 },
  ticketChip: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.crimsonBright,
    borderTopLeftRadius: 13,
    borderTopRightRadius: 13,
    borderBottomRightRadius: 13,
    borderBottomLeftRadius: 4,
  },
  ticketChipText: { color: colors.white, fontFamily: fonts.serif, fontSize: 15 },
  ticketFoot: { color: "#6F5D59", fontFamily: fonts.regular, fontSize: 10 },
  orbit: { position: "absolute", zIndex: 2, borderWidth: 1, borderColor: "rgba(165,19,45,0.28)", borderRadius: 999 },
  orbitOne: { top: 8, right: 0, width: 115, height: 115 },
  orbitTwo: { bottom: 8, left: "2%", width: 75, height: 75 },

  values: { paddingVertical: 50, paddingHorizontal: 24, backgroundColor: colors.dark, gap: 30 },
  valuesTitle: { color: colors.roseLabel, fontFamily: fonts.extrabold, fontSize: 11, letterSpacing: 1.5 },
  valueRow: { flexDirection: "row", gap: 12 },
  valueNumber: { width: 35, color: colors.roseText, fontFamily: fonts.serif, fontSize: 16 },
  valueText: { flex: 1, maxWidth: 260, color: colors.white, fontFamily: fonts.serif, fontSize: 20, lineHeight: 25 },
});
