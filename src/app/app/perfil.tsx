import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Link, useRouter } from "expo-router";
import type { ComponentProps } from "react";
import { useEffect, useState } from "react";
import { Alert, Image, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DonationReminder } from "../../components/DonationReminder";
import { palette } from "../../constants/palette";
import { fonts } from "../../constants/theme";
import { normalizeBloodType } from "../../lib/donation";
import { firstName, getSession, signOut as clearSession } from "../../lib/session";
import { getDonationHistory, getLocalPreferences, saveDonationHistory, saveLocalPreferences, type DonationRecord } from "../../lib/local-data";

type IconName = ComponentProps<typeof Feather>["name"];

export default function Perfil() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = getSession();
  const name = firstName(user);
  const bloodType = normalizeBloodType(user?.bloodType);

  const [reminders, setReminders] = useState(false);
  const [urgentAlerts, setUrgentAlerts] = useState(false);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [showDonationForm, setShowDonationForm] = useState(false);
  const [donationDate, setDonationDate] = useState("");
  const [donationPlace, setDonationPlace] = useState("");
  const [historyError, setHistoryError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.email) return;
    getLocalPreferences(user.email).then((preferences) => {
      setReminders(preferences.reminders);
      setUrgentAlerts(preferences.urgentAlerts);
    });
    getDonationHistory(user.email).then(setDonations);
  }, [user?.email]);

  async function addDonationRecord() {
    setHistoryError(null);
    const match = donationDate.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) {
      setHistoryError("Informe a data no formato DD/MM/AAAA.");
      return;
    }
    const [, dayText, monthText, yearText] = match;
    const day = Number(dayText);
    const month = Number(monthText);
    const year = Number(yearText);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day || date > new Date()) {
      setHistoryError("Informe uma data válida, que não seja futura.");
      return;
    }
    if (!user?.email) return;

    const record: DonationRecord = {
      id: `${Date.now()}`,
      date: `${yearText}-${monthText}-${dayText}`,
      ...(donationPlace.trim() ? { unitName: donationPlace.trim() } : {}),
    };
    const updated = [...donations, record].sort((a, b) => b.date.localeCompare(a.date));
    await saveDonationHistory(user.email, updated);
    setDonations(updated);
    setDonationDate("");
    setDonationPlace("");
    setShowDonationForm(false);
  }

  const lastDonation = donations[0]?.date
    ? new Date(`${donations[0].date}T00:00:00`).toLocaleDateString("pt-BR")
    : "—";

  function updatePreferences(next: { reminders?: boolean; urgentAlerts?: boolean }) {
    const updated = {
      reminders: next.reminders ?? reminders,
      urgentAlerts: next.urgentAlerts ?? urgentAlerts,
    };
    setReminders(updated.reminders);
    setUrgentAlerts(updated.urgentAlerts);
    if (user?.email) void saveLocalPreferences(user.email, updated);
  }

  async function sairDaConta() {
    try {
      await clearSession();
    } finally {
      router.replace("/");
    }
  }

  function signOut() {
    if (Platform.OS === "web") {
      if (window.confirm("Tem certeza que deseja sair?")) void sairDaConta();
      return;
    }
    Alert.alert("Sair da conta", "Tem certeza que deseja sair?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", style: "destructive", onPress: () => void sairDaConta() },
    ]);
  }

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.h1}>Perfil</Text>

      {/* identidade */}
      <View style={styles.identity}>
        <View style={styles.avatar}>
          {user?.profilePhotoUrl ? (
            <Image source={{ uri: user.profilePhotoUrl }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.name ?? name}</Text>
        <Text style={styles.identitySub}>{bloodType ? `Tipo sanguíneo informado: ${bloodType}` : "Tipo sanguíneo não informado"}</Text>
        </View>
      </View>

      {/* carteirinha */}
      <LinearGradient
        colors={[palette.redBright, palette.red, palette.redDeep]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.cardTop}>
          <Text style={styles.cardBrand}>Doe+</Text>
          <Text style={styles.cardKind}>Perfil DOE+</Text>
        </View>

        <Text style={styles.cardName}>{user?.name ?? name}</Text>

        <View style={styles.cardBottom}>
          <View>
            <Text style={styles.cardLabel}>E-mail da conta</Text>
            <Text style={styles.cardValue}>{user?.email ?? "—"}</Text>
          </View>
          <View style={styles.cardBloodBox}>
            <Text style={styles.cardBlood}>{bloodType}</Text>
          </View>
        </View>

        <View style={styles.cardRing} />
      </LinearGradient>

      {/* orientação de elegibilidade */}
      <View style={[styles.statusCard, styles.statusWait]}>
        <View style={[styles.statusIcon, { backgroundColor: palette.red }]}>
          <Feather name="info" size={16} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.statusTitle}>Confirme sua elegibilidade na unidade</Text>
          <Text style={styles.statusText}>A equipe do hemocentro avalia os critérios e o intervalo adequado para cada doador.</Text>
        </View>
      </View>

      {/* métricas */}
      <View style={styles.metrics}>
        <Metric value={String(donations.length)} label="doações registradas" />
        <Metric value={lastDonation} label="última registrada" />
        <Metric value={bloodType ?? "—"} label="tipo" />
      </View>

      {/* histórico */}
      <Section title="Histórico">
        <View style={styles.row}>
          <View style={styles.rowIcon}><Feather name="info" size={15} color={palette.red} /></View>
          <Text style={[styles.rowTitle, { flex: 1 }]}>Registros adicionados por você ficam salvos somente neste aparelho e não são verificados pelo hemocentro.</Text>
        </View>
        {donations.slice(0, 3).map((record) => (
          <View key={record.id} style={styles.historyItem}>
            <Text style={styles.historyDate}>{new Date(`${record.date}T00:00:00`).toLocaleDateString("pt-BR")}</Text>
            {record.unitName ? <Text style={styles.historyPlace}>{record.unitName}</Text> : null}
          </View>
        ))}
        {showDonationForm ? (
          <View style={styles.historyForm}>
            <TextInput
              value={donationDate}
              onChangeText={setDonationDate}
              placeholder="Data da doação (DD/MM/AAAA)"
              placeholderTextColor={palette.faint}
              keyboardType="numbers-and-punctuation"
              style={styles.historyInput}
              accessibilityLabel="Data da doação"
            />
            <TextInput
              value={donationPlace}
              onChangeText={setDonationPlace}
              placeholder="Unidade (opcional)"
              placeholderTextColor={palette.faint}
              style={styles.historyInput}
              accessibilityLabel="Unidade onde doou, opcional"
            />
            {historyError ? <Text style={styles.historyError}>{historyError}</Text> : null}
            <View style={styles.historyActions}>
              <Pressable onPress={() => setShowDonationForm(false)} style={styles.historyCancel}>
                <Text style={styles.historyCancelText}>Cancelar</Text>
              </Pressable>
              <Pressable onPress={() => void addDonationRecord()} style={styles.historySave}>
                <Text style={styles.historySaveText}>Salvar no aparelho</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable onPress={() => setShowDonationForm(true)} style={styles.historyAdd} accessibilityRole="button">
            <Feather name="plus" size={15} color={palette.red} />
            <Text style={styles.historyAddText}>Registrar doação realizada</Text>
          </Pressable>
        )}
      </Section>

      {/* configurações */}
      <Section title="Configurações">
        <SwitchRow icon="bell" label="Lembretes de doação" value={reminders} onChange={(value) => updatePreferences({ reminders: value })} />
        <SwitchRow icon="alert-circle" label="Alertas de urgência" value={urgentAlerts} onChange={(value) => updatePreferences({ urgentAlerts: value })} />
        <Text style={styles.settingsNote}>Suas preferências ficam salvas neste aparelho. Ativar o botão ainda não envia notificações; isso será conectado depois.</Text>
        <NavRow icon="droplet" label="Tipo sanguíneo" onPress={() => router.push("/app/tip_sanguineo")} />
        <NavRow icon="map-pin" label="Unidades parceiras" onPress={() => router.push("/app/unidades")} />
      </Section>

      <Link href="/app/sobre" style={{ color: "#9D122B", fontWeight: "700", paddingVertical: 12 }}>Sobre e fontes</Link>
      <DonationReminder email={getSession()?.email ?? ""} />

      <Pressable onPress={signOut} style={styles.signOut} accessibilityRole="button">
        <Feather name="log-out" size={16} color={palette.redDeep} />
        <Text style={styles.signOutText}>Sair da conta</Text>
      </Pressable>
    </ScrollView>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue} numberOfLines={1}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function SwitchRow({
  icon,
  label,
  value,
  onChange,
  disabled = false,
}: {
  icon: IconName;
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Feather name={icon} size={15} color={palette.red} />
      </View>
      <Text style={[styles.rowTitle, { flex: 1 }]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ false: palette.line, true: "#F5A3A9" }}
        thumbColor={value ? palette.red : "#FFFFFF"}
      />
    </View>
  );
}

function NavRow({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, styles.rowBorder, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.rowIcon}>
        <Feather name={icon} size={15} color={palette.red} />
      </View>
      <Text style={[styles.rowTitle, { flex: 1 }]}>{label}</Text>
      <Feather name="chevron-right" size={16} color={palette.faint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: palette.canvas },
  h1: { color: palette.ink, fontFamily: fonts.serif, fontSize: 32, letterSpacing: -0.6 },

  identity: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 18, marginBottom: 22 },
  avatar: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    backgroundColor: palette.redSoft,
    borderWidth: 1,
    borderColor: "#F5C2C2",
  },
  avatarImage: { width: 56, height: 56, borderRadius: 28 },
  avatarText: { color: palette.redDeep, fontFamily: fonts.extrabold, fontSize: 20 },
  name: { color: palette.ink, fontFamily: fonts.bold, fontSize: 17 },
  identitySub: { marginTop: 2, color: palette.muted, fontFamily: fonts.regular, fontSize: 13 },

  card: {
    height: 196,
    padding: 22,
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#7F1D1D",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 8,
  },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  cardBrand: { color: "#FFFFFF", fontFamily: fonts.serif, fontSize: 22 },
  cardKind: { color: "rgba(255,255,255,0.8)", fontFamily: fonts.bold, fontSize: 11 },
  cardName: { marginTop: 26, color: "#FFFFFF", fontFamily: fonts.extrabold, fontSize: 18 },
  cardBottom: { marginTop: "auto", flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  cardLabel: { color: "rgba(255,255,255,0.7)", fontFamily: fonts.regular, fontSize: 10 },
  cardValue: { marginTop: 2, color: "#FFFFFF", fontFamily: fonts.bold, fontSize: 14, letterSpacing: 1 },
  cardBloodBox: {
    minWidth: 56,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: "center",
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  cardBlood: { color: "#FFFFFF", fontFamily: fonts.serif, fontSize: 26 },
  cardRing: {
    position: "absolute",
    right: -60,
    top: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },

  statusCard: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 16, padding: 16, borderRadius: 18, borderWidth: 1 },
  statusOk: { backgroundColor: palette.successSoft, borderColor: "#CDEBD9" },
  statusWait: { backgroundColor: palette.redSoft, borderColor: "#F5C2C2" },
  statusIcon: { width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: 16 },
  statusTitle: { color: palette.ink, fontFamily: fonts.bold, fontSize: 14 },
  statusText: { marginTop: 2, color: palette.muted, fontFamily: fonts.regular, fontSize: 12, lineHeight: 17 },

  metrics: { flexDirection: "row", gap: 10, marginTop: 14 },
  metric: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
  },
  metricValue: { color: palette.redDeep, fontFamily: fonts.serif, fontSize: 18 },
  metricLabel: { marginTop: 2, color: palette.muted, fontFamily: fonts.regular, fontSize: 11 },

  section: { marginTop: 26 },
  sectionTitle: { marginBottom: 10, color: palette.ink, fontFamily: fonts.serif, fontSize: 20 },
  sectionCard: { borderRadius: 20, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surface, paddingHorizontal: 16 },

  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 },
  rowBorder: { borderTopWidth: 1, borderColor: palette.line },
  rowIcon: { width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: 10, backgroundColor: palette.redSoft },
  rowTitle: { color: palette.ink, fontFamily: fonts.bold, fontSize: 14 },
  rowSub: { marginTop: 2, color: palette.muted, fontFamily: fonts.regular, fontSize: 12 },
  settingsNote: { paddingBottom: 14, color: palette.muted, fontFamily: fonts.regular, fontSize: 11, lineHeight: 17 },
  historyItem: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 10, borderTopWidth: 1, borderColor: palette.line },
  historyDate: { color: palette.ink, fontFamily: fonts.bold, fontSize: 13 },
  historyPlace: { flex: 1, marginLeft: 12, textAlign: "right", color: palette.muted, fontFamily: fonts.regular, fontSize: 12 },
  historyAdd: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginVertical: 10, borderWidth: 1, borderColor: palette.line, borderRadius: 13, backgroundColor: palette.surface },
  historyAddText: { color: palette.red, fontFamily: fonts.bold, fontSize: 12 },
  historyForm: { gap: 10, paddingTop: 10, paddingBottom: 12 },
  historyInput: { minHeight: 44, paddingHorizontal: 12, borderWidth: 1, borderColor: palette.line, borderRadius: 12, backgroundColor: palette.canvas, color: palette.ink, fontFamily: fonts.regular, fontSize: 13 },
  historyError: { color: palette.red, fontFamily: fonts.bold, fontSize: 12 },
  historyActions: { flexDirection: "row", gap: 10 },
  historyCancel: { flex: 1, minHeight: 42, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: palette.canvas },
  historyCancelText: { color: palette.muted, fontFamily: fonts.bold, fontSize: 12 },
  historySave: { flex: 1, minHeight: 42, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: palette.red },
  historySaveText: { color: "#FFFFFF", fontFamily: fonts.bold, fontSize: 12 },

  signOut: {
    marginTop: 28,
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F5C2C2",
    backgroundColor: palette.redSoft,
  },
  signOutText: { color: palette.redDeep, fontFamily: fonts.extrabold, fontSize: 14 },
});
