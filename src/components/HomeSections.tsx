import { Feather } from "@expo/vector-icons";
import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../constants/theme";
import { HeartbeatPulse, PressableScale } from "./AnimatedPrimitives";

const HEMOCOMPONENTES = [
  ["Hemácias", "Tratam anemias graves e hemorragias em cirurgias e acidentes."],
  ["Plaquetas", "Ajudam pacientes em tratamento oncológico, como quimioterapia."],
  ["Plasma", "Auxilia vítimas de queimaduras graves e problemas de coagulação."],
  ["Crioprecipitado", "Usado em hemofilias e deficiências de alguns fatores de coagulação."],
] as const;

const PILARES = [
  ["calendar", "A partir de 16 anos (menores com autorização do responsável)"],
  ["activity", "Pelo menos 50 kg"],
  ["credit-card", "Documento oficial com foto"],
  ["coffee", "Estar alimentado e hidratado"],
] as const;

export function ImpactoDaDoacao() {
  return (
    <View style={styles.secao}>
      <Text style={styles.eyebrow}>O IMPACTO DE UMA ÚNICA BOLSA</Text>
      <View style={styles.titulo}>
        <HeartbeatPulse size={48}>
          <Feather name="droplet" size={26} color={colors.crimson} />
        </HeartbeatPulse>
        <Text accessibilityRole="header" style={styles.h2}>Uma doação pode ajudar até 4 vidas</Text>
      </View>
      <Text style={styles.texto}>O sangue doado é separado em componentes, e cada um tem uma função.</Text>
      {HEMOCOMPONENTES.map(([nome, descricao]) => (
        <View key={nome} style={styles.card}>
          <Text style={styles.cardTitulo}>{nome}</Text>
          <Text style={styles.texto}>{descricao}</Text>
        </View>
      ))}
    </View>
  );
}

export function PrimeiraDoacao() {
  return (
    <View style={styles.secao}>
      <Text style={styles.eyebrow}>VAI DOAR PELA PRIMEIRA VEZ?</Text>
      <Text accessibilityRole="header" style={styles.h2}>O básico para se preparar</Text>
      {PILARES.map(([icone, texto]) => (
        <View key={texto} style={styles.card}>
          <Feather name={icone} size={18} color={colors.crimson} />
          <Text style={[styles.texto, styles.pilarTexto]}>{texto}</Text>
        </View>
      ))}
      <Text style={styles.nota}>A aptidão médica é avaliada exclusivamente na triagem presencial do hemocentro.</Text>
      <Link href="/app/campanhas" asChild>
        <PressableScale accessibilityRole="link" style={styles.botao}>
          <Text style={styles.botaoTexto}>Como agendar nos canais oficiais</Text>
        </PressableScale>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  secao: { paddingHorizontal: 20, paddingVertical: 12, gap: 10 },
  eyebrow: { color: "#A17676", fontFamily: fonts.extrabold, fontSize: 11, letterSpacing: 1.5 },
  titulo: { flexDirection: "row", alignItems: "center", gap: 12 },
  h2: { flex: 1, color: colors.ink, fontFamily: fonts.serif, fontSize: 26 },
  texto: { color: colors.muted, fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  card: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8, padding: 16, borderRadius: 20, borderBottomLeftRadius: 7, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.inputBg },
  cardTitulo: { width: "100%", color: colors.ink, fontFamily: fonts.bold, fontSize: 15 },
  pilarTexto: { flex: 1 },
  nota: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12 },
  botao: { minHeight: 48, alignItems: "center", justifyContent: "center", borderRadius: 16, backgroundColor: colors.crimson },
  botaoTexto: { color: colors.white, fontFamily: fonts.extrabold, fontSize: 14 },
});
