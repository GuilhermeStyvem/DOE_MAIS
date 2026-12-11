import { DonorGuide } from "../../components/DonorGuide";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Link } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, Image, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { PressableScale } from "../../components/AnimatedPrimitives";
import { ImpactoDaDoacao, PrimeiraDoacao } from "../../components/HomeSections";
import ScrollReveal from "../../components/ScrollReveal";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Brand from "../../components/Brand";
import { colors, fonts } from "../../constants/theme";
import { firstName, getSession } from "../../lib/session";
import { getUnits, Unit } from "../../lib/units";

const HERO_PHOTO =
  "https://images.unsplash.com/photo-1615461066159-fea0960485d5?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=82&w=900";

const DONOR_BENEFITS = [
  {
    tag: "LEI TRABALHISTA",
    title: "Atestado de 1 dia (CLT)",
    copy: "Direito a 1 dia de folga remunerada a cada 12 meses mediante declaração do hemocentro.",
    image:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=600&q=80",
  },
  {
    tag: "ATENDIMENTO",
    title: "Prioridade por 120 dias",
    copy: "Atendimento prioritário em filas (bancos, mercados e órgãos públicos) com comprovante.",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=600&q=80",
  },
  {
    tag: "EDITAIS PÚBLICOS",
    title: "Isenção em concursos",
    copy: "Doadores regulares têm isenção de taxa em concursos do DF e órgãos aderentes.",
    image:
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80",
  },
  {
    tag: "SAÚDE PREVENTIVA",
    title: "Check-up gratuito",
    copy: "Triagem clínica e exames laboratoriais gratuitos disponíveis após a coleta.",
    image:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=600&q=80",
  },
];

export default function Home() {
  const insets = useSafeAreaInsets();
  const user = getSession();
  const name = firstName(user);
  const bloodType = user?.bloodType;
  const [featuredUnit, setFeaturedUnit] = useState<Unit | null>(null);

  useEffect(() => {
    getUnits()
      .then((units) => setFeaturedUnit(units[0] ?? null))
      .catch(() => setFeaturedUnit(null));
  }, []);

  const scrollY = useRef(new Animated.Value(0)).current;
  const { height: viewportHeight } = useWindowDimensions();

  return (
    <Animated.ScrollView
      style={styles.page}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
      scrollEventThrottle={16}
      contentContainerStyle={{
        paddingTop: Math.max(insets.top, Platform.OS === "android" ? 28 : 0),
        paddingBottom: Math.max(insets.bottom, 16) + 24,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* topbar */}
      <View style={styles.topbar}>
        <Brand />
        <Link href="/app/perfil" asChild>
          <Pressable style={styles.avatar} accessibilityRole="link" accessibilityLabel="Perfil">
            <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
          </Pressable>
        </Link>
      </View>

      {/* intro */}
      <ScrollReveal scrollY={scrollY} viewportHeight={viewportHeight} delay={0}>
<View style={styles.intro}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>SUA REDE DE VIDA</Text>
          <Text style={styles.h1}>Olá, {name}.</Text>
          <Text style={styles.introCopy}>Encontre informações para planejar sua próxima doação.</Text>
        </View>
        <View style={styles.streak}>
          <Text style={styles.streakNumber}>{bloodType ?? "—"}</Text>
          <Text style={styles.streakLabel}>tipo sanguíneo</Text>
        </View>
      </View>
      </ScrollReveal>

      {/* hero */}
      <ScrollReveal scrollY={scrollY} viewportHeight={viewportHeight} delay={120}>
<View style={styles.hero}>
        <View style={styles.heroPhoto}>
          <Image source={{ uri: HERO_PHOTO }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <LinearGradient
            colors={["#9D122B", "rgba(157,18,43,0.1)"]}
            locations={[0, 0.45]}
            start={{ x: 0, y: 0.1 }}
            end={{ x: 1, y: 0.4 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={["rgba(157,18,43,0)", "#9D122B"]}
            locations={[0.5, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>
        <View style={styles.heroOrbit} />

        <View style={styles.heroContent}>
          <View style={styles.liveLabel}>
            <View style={styles.liveDotRing}>
              <View style={styles.liveDot} />
            </View>
            <Text style={styles.liveText}>SEU PRÓXIMO PASSO</Text>
          </View>

          <Text style={styles.heroTitle}>Encontre um serviço de hemoterapia.</Text>
          <Text style={styles.heroText}>
            Consulte os dados do CNES e confirme atendimento e horários diretamente com a unidade.
          </Text>

          <Link href="/app/unidades" asChild>
            <PressableScale style={styles.primaryAction} accessibilityRole="link">
              <Text style={styles.primaryActionText}>Ver unidades</Text>
              <Feather name="arrow-right" size={16} color="#8F1029" />
            </PressableScale>
          </Link>
        </View>

        <Text style={styles.heroBlood}>{bloodType ?? "DOE+"}</Text>
      </View>
      </ScrollReveal>

      {/* próximo passo */}
      <ScrollReveal scrollY={scrollY} viewportHeight={viewportHeight} delay={0}>
<View style={styles.nextStep}>
        <View style={styles.sectionHeading}>
          <View>
            <Text style={[styles.eyebrow, { marginBottom: 3 }]}>SERVIÇOS NO DISTRITO FEDERAL</Text>
            <Text style={styles.h2}>Encontre uma unidade</Text>
          </View>
          <Link href="/app/unidades" asChild>
            <Pressable accessibilityRole="link">
              <Text style={styles.textButton}>Ver lista</Text>
            </Pressable>
          </Link>
        </View>

        <Link href="/app/unidades" asChild>
          <Pressable style={styles.locationRow} accessibilityRole="link">
            <View style={styles.locationIcon}>
              <Feather name="map-pin" size={19} color="#A51530" />
            </View>
            <View style={styles.locationCopy}>
              <Text style={styles.locationTitle}>
                {featuredUnit?.name ?? "Serviços no Distrito Federal"}
              </Text>
              <Text style={styles.locationSub} numberOfLines={1}>
                {featuredUnit?.address ?? "Endereços cadastrados no CNES"}
              </Text>
              <View style={styles.openRow}>
                <Feather name="info" size={12} color="#3F7A58" />
                <Text style={styles.openText}>Confirme o atendimento por telefone</Text>
              </View>
            </View>
            <View style={styles.roundArrow}>
              <Feather name="arrow-right" size={15} color="#9D122B" />
            </View>
          </Pressable>
        </Link>
      </View>
      </ScrollReveal>

      {/* direitos e benefícios do doador */}
      <ScrollReveal scrollY={scrollY} viewportHeight={viewportHeight} delay={0}>
<View style={styles.benefitsSection}>
        <View style={styles.benefitsHeader}>
          <Text style={[styles.eyebrow, { marginBottom: 3 }]}>CONHEÇA SEUS DIREITOS</Text>
          <Text style={styles.h2}>Benefícios de ser doador</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.benefitsRow}
        >
          {DONOR_BENEFITS.map((item) => (
            <View key={item.title} style={styles.benefitCard}>
              <View style={styles.benefitImageWrap}>
                <Image
                  source={{ uri: item.image }}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                />
                <LinearGradient
                  colors={["rgba(157,18,43,0.15)", "rgba(157,18,43,0.68)"]}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.benefitTag}>
                  <Text style={styles.benefitTagText}>{item.tag}</Text>
                </View>
              </View>

              <View style={styles.benefitBody}>
                <Text style={styles.benefitTitle}>{item.title}</Text>
                <Text style={styles.benefitCopy}>{item.copy}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
      </ScrollReveal>
      <ScrollReveal scrollY={scrollY} viewportHeight={viewportHeight}>
        <ImpactoDaDoacao />
      </ScrollReveal>
      <ScrollReveal scrollY={scrollY} viewportHeight={viewportHeight}>
        <PrimeiraDoacao />
      </ScrollReveal>
      <ScrollReveal scrollY={scrollY} viewportHeight={viewportHeight}>
        <DonorGuide />
      </ScrollReveal>
      <Link href="/app/sobre" style={{ padding: 20, color: "#9D122B", fontWeight: "700" }}>Sobre e fontes</Link>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 12,
  },
  avatar: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E4DBD5",
    borderRadius: 19,
    backgroundColor: colors.white,
  },
  avatarText: { color: "#8F1730", fontFamily: fonts.extrabold, fontSize: 13 },

  intro: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 20,
    paddingHorizontal: 22,
    paddingTop: 27,
    paddingBottom: 23,
  },
  eyebrow: {
    marginBottom: 7,
    color: "#A17676",
    fontFamily: fonts.extrabold,
    fontSize: 11,
    letterSpacing: 1.5,
  },
  h1: { color: "#261B1B", fontFamily: fonts.serif, fontSize: 40, lineHeight: 40, letterSpacing: -1 },
  introCopy: {
    maxWidth: 285,
    marginTop: 10,
    color: "#756666",
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
  },
  streak: { alignItems: "center", paddingBottom: 2 },
  streakNumber: { color: "#AE1832", fontFamily: fonts.serif, fontSize: 27, lineHeight: 28 },
  streakLabel: { color: "#9C8D89", fontFamily: fonts.bold, fontSize: 10 },

  hero: {
    marginHorizontal: 14,
    minHeight: 354,
    overflow: "hidden",
    backgroundColor: colors.crimson,
    borderTopLeftRadius: 31,
    borderTopRightRadius: 31,
    borderBottomRightRadius: 31,
    borderBottomLeftRadius: 10,
    shadowColor: "#680E21",
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  heroPhoto: { position: "absolute", top: 0, right: 0, left: "39%", height: "47%" },
  heroOrbit: {
    position: "absolute",
    right: -85,
    bottom: -110,
    width: 245,
    height: 245,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    borderRadius: 123,
  },
  heroContent: { paddingTop: 28, paddingHorizontal: 24, paddingBottom: 24 },
  liveLabel: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    borderRadius: 999,
    backgroundColor: "rgba(92,4,24,0.18)",
  },
  liveDotRing: {
    width: 14,
    height: 14,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 7,
    backgroundColor: "rgba(255,172,179,0.13)",
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#FFACB3" },
  liveText: { color: colors.white, fontFamily: fonts.extrabold, fontSize: 10, letterSpacing: 1.2 },
  heroTitle: {
    marginTop: 84,
    marginBottom: 8,
    color: colors.white,
    fontFamily: fonts.serif,
    fontSize: 31,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  heroText: {
    maxWidth: 290,
    color: "rgba(255,255,255,0.72)",
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  primaryAction: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: 158,
    marginTop: 19,
    paddingVertical: 12,
    paddingLeft: 17,
    paddingRight: 14,
    borderRadius: 99,
    backgroundColor: "#FFF7F2",
  },
  primaryActionText: { color: "#8F1029", fontFamily: fonts.extrabold, fontSize: 13 },
  heroBlood: {
    position: "absolute",
    zIndex: 1,
    right: 24,
    bottom: 22,
    color: "rgba(255,255,255,0.18)",
    fontFamily: fonts.serif,
    fontSize: 56,
  },

  nextStep: { paddingTop: 35, paddingHorizontal: 22 },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  h2: { color: "#261B1B", fontFamily: fonts.serif, fontSize: 25, letterSpacing: -0.4 },
  textButton: { color: colors.crimson, fontFamily: fonts.extrabold, fontSize: 12 },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 17,
    borderWidth: 1,
    borderColor: "#E8DED8",
    backgroundColor: colors.inputBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 7,
  },
  locationIcon: {
    width: 43,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3E7E5",
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    borderBottomRightRadius: 15,
    borderBottomLeftRadius: 5,
  },
  locationCopy: { flex: 1, minWidth: 0 },
  locationTitle: { marginBottom: 3, color: "#261B1B", fontFamily: fonts.bold, fontSize: 14 },
  locationSub: { marginBottom: 7, color: "#8D7D79", fontFamily: fonts.regular, fontSize: 11 },
  openRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  openText: { color: "#3F7A58", fontFamily: fonts.extrabold, fontSize: 10 },
  roundArrow: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E3D7D1",
    borderRadius: 17,
  },

  benefitsSection: { paddingTop: 32 },
  benefitsHeader: { paddingHorizontal: 22 },
  benefitsRow: { paddingHorizontal: 22, paddingTop: 14, gap: 14 },
  benefitCard: {
    width: 245,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E8DED8",
    borderRadius: 22,
    backgroundColor: colors.inputBg,
  },
  benefitImageWrap: {
    height: 112,
    backgroundColor: "#F3E7E5",
    justifyContent: "flex-end",
    padding: 12,
  },
  benefitTag: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: "rgba(38, 27, 27, 0.55)",
  },
  benefitTagText: {
    color: "#FFFFFF",
    fontFamily: fonts.extrabold,
    fontSize: 9,
    letterSpacing: 1,
  },
  benefitBody: {
    padding: 15,
    gap: 6,
  },
  benefitTitle: { color: "#261B1B", fontFamily: fonts.bold, fontSize: 15 },
  benefitCopy: { color: "#756666", fontFamily: fonts.regular, fontSize: 12, lineHeight: 18 },
});
