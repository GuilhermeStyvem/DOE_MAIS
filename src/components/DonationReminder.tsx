import { useEffect, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { colors, fonts } from "../constants/theme";
import { readLocal, writeLocal } from "../lib/local-storage";

type Data = { date: string; sex: "M" | "F" };

function nextDate({ date, sex }: Data) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(date);
  if (!m) return null;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const last = new Date(y, mo - 1, d);
  if (last.getDate() !== d || last.getMonth() !== mo - 1 || last > new Date()) return null;
  last.setDate(last.getDate() + (sex === "M" ? 60 : 90));
  return last.toLocaleDateString("pt-BR");
}

export function DonationReminder({ email }: { email: string }) {
  const key = `doe-plus.v1.reminder.${email}`;
  const [data, setData] = useState<Data>({ date: "", sex: "F" });
  useEffect(() => {
    void readLocal<Data>(key, { date: "", sex: "F" }).then(setData);
  }, [key]);
  function update(next: Data) {
    setData(next);
    void writeLocal(key, next);
  }
  const next = nextDate(data);
  const text = { color: colors.ink, fontFamily: fonts.regular };
  return (
    <View style={{ backgroundColor: colors.inputBg, borderRadius: 20, padding: 18, gap: 10, marginVertical: 12 }}>
      <Text style={{ ...text, fontFamily: fonts.serif, fontSize: 20 }}>Lembrete de próxima doação</Text>
      <TextInput accessibilityLabel="Data da última doação" placeholder="Última doação (dd/mm/aaaa)" value={data.date} maxLength={10} onChangeText={(date) => update({ ...data, date })} style={{ ...text, borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 12 }} />
      <View style={{ flexDirection: "row", gap: 8 }}>
        {(["F", "M"] as const).map((sex) => (
          <Pressable key={sex} accessibilityRole="radio" accessibilityState={{ checked: data.sex === sex }} onPress={() => update({ ...data, sex })} style={{ padding: 12, borderRadius: 14, backgroundColor: data.sex === sex ? colors.blush : colors.white }}>
            <Text style={text}>{sex === "F" ? "Feminino" : "Masculino"}</Text>
          </Pressable>
        ))}
      </View>
      {next && <Text style={{ ...text, fontFamily: fonts.bold }}>Intervalo mínimo estimado: a partir de {next}</Text>}
      <Text style={{ ...text, fontSize: 12 }}>Controle pessoal salvo neste aparelho. Não substitui a triagem clínica; idade e outras condições podem mudar o intervalo.</Text>
    </View>
  );
}
