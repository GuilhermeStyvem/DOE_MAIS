import { ScrollView, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScreenHeader } from "../../components/ScreenHeader";
import { colors, fonts } from "../../constants/theme";

const BLOCKS: [string, string][] = [
  ["Objetivo", "O DOE+ reúne informação e localização para facilitar a doação de sangue no Distrito Federal."],
  ["Origem dos dados", "As unidades vêm de bases públicas de estabelecimentos de saúde (CNES) e de dados mantidos pelo projeto. Confirme horários e telefones com a unidade antes de ir."],
  ["O que o app não faz", "Não faz triagem clínica, não avalia se você pode doar, não agenda horários e não informa nível de estoque. A liberação ocorre só na triagem presencial do hemocentro."],
  ["Agendamento", "É feito diretamente no portal oficial, aberto pelo botão da tela Unidades."],
  ["Privacidade", "Perfil e preferências ficam salvos neste aparelho."],
];

export default function Sobre() {
  const { top } = useSafeAreaInsets();
  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: top + 12, gap: 16 }}>
      <ScreenHeader title="Sobre e fontes" />
      {BLOCKS.map(([t, b]) => (
        <Text key={t} style={{ color: colors.ink, fontFamily: fonts.regular, lineHeight: 22 }}>
          <Text style={{ fontFamily: fonts.bold }}>{t}. </Text>{b}
        </Text>
      ))}
    </ScrollView>
  );
}
