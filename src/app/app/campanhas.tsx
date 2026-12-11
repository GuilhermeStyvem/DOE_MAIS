import { Feather } from "@expo/vector-icons";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../../constants/theme";
import { CANAIS, FONTE_FHB, OUTRAS_FORMAS, PASSOS_AGENDAMENTO, VERIFICAR_EM_CASA_URL } from "../../lib/agendamentoData";

type Campanha = { id: string; titulo: string; periodo: string; local: string; urgencia: "Crítico" | "Alerta" | "Estável"; fonteUrl: string };

// Cadastre aqui somente campanhas confirmadas em fonte oficial.
const CAMPANHAS: Campanha[] = [];

function abrirLink(url: string) {
  void Linking.openURL(url);
}

export default function Campanhas() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView contentContainerStyle={[styles.page, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 }]}>
      <Text accessibilityRole="header" style={styles.titulo}>Campanhas e agendamento</Text>
      <Text style={styles.texto}>O DOE+ não agenda horários. Aqui estão os canais oficiais e o que saber antes de ir.</Text>

      <Text style={styles.eyebrow}>CAMPANHAS ATIVAS</Text>
      {CAMPANHAS.length === 0 ? (
        <Text style={styles.card}>Nenhuma campanha cadastrada no momento. Acompanhe as divulgações oficiais da FHB.</Text>
      ) : (
        CAMPANHAS.map((campanha) => (
          <Pressable key={campanha.id} accessibilityRole="link" onPress={() => abrirLink(campanha.fonteUrl)} style={styles.card}>
            <Text style={styles.cardTitulo}>{campanha.titulo}</Text>
            <Text style={styles.texto}>{campanha.periodo} · {campanha.local} · {campanha.urgencia}</Text>
          </Pressable>
        ))
      )}

      <Text style={styles.eyebrow}>COMO AGENDAR</Text>
      {CANAIS.map((canal) => (
        <Pressable key={canal.id} accessibilityRole="link" onPress={() => abrirLink(canal.url)} style={styles.canal}>
          <Feather name={canal.icone} size={20} color={colors.crimson} />
          <View style={styles.canalTexto}>
            <Text style={styles.cardTitulo}>{canal.titulo}</Text>
            <Text style={styles.texto}>{canal.detalhe}</Text>
          </View>
        </Pressable>
      ))}
      <View style={styles.card}>
        {PASSOS_AGENDAMENTO.map((passo, indice) => (
          <Text key={passo} style={styles.texto}>{indice + 1}. {passo}</Text>
        ))}
      </View>

      <Text style={styles.eyebrow}>CONFIRA DE CASA</Text>
      <Pressable accessibilityRole="link" onPress={() => abrirLink(VERIFICAR_EM_CASA_URL)} style={styles.canal}>
        <Feather name="external-link" size={20} color={colors.crimson} />
        <View style={styles.canalTexto}>
          <Text style={styles.cardTitulo}>Regras atuais de doação (site da FHB)</Text>
          <Text style={styles.texto}>Veja no site oficial quem pode doar. O DOE+ não avalia aptidão: a liberação é na triagem presencial.</Text>
        </View>
      </Pressable>

      <Text style={styles.eyebrow}>OUTRAS FORMAS DE DOAR</Text>
      {OUTRAS_FORMAS.map(([titulo, descricao]) => (
        <View key={titulo} style={styles.card}>
          <Text style={styles.cardTitulo}>{titulo}</Text>
          <Text style={styles.texto}>{descricao}</Text>
        </View>
      ))}
      <Text style={styles.fonte}>{FONTE_FHB}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, gap: 12, backgroundColor: colors.bg },
  titulo: { color: colors.ink, fontFamily: fonts.serif, fontSize: 30 },
  eyebrow: { marginTop: 12, color: "#A17676", fontFamily: fonts.extrabold, fontSize: 11, letterSpacing: 1.5 },
  texto: { color: colors.muted, fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  card: { gap: 6, padding: 16, borderRadius: 20, borderBottomLeftRadius: 7, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.inputBg, color: colors.muted, fontFamily: fonts.regular },
  cardTitulo: { color: colors.ink, fontFamily: fonts.bold, fontSize: 15 },
  canal: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderRadius: 20, borderBottomLeftRadius: 7, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.inputBg },
  canalTexto: { flex: 1, gap: 2 },
  fonte: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12 },
});
