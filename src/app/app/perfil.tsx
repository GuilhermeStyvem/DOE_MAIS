import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import type { ComponentProps } from "react";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { palette } from "../../constants/palette";
import { fonts } from "../../constants/theme";
import {
  DONATIONS,
  formatShortDate,
  normalizeBloodType,
  nextEligibleDate,
  startOfDay,
} from "../../lib/donation";
import { firstName, getSession } from "../../lib/session";

type IconName = ComponentProps<typeof Feather>["name"];

const CARD_NUMBER = "4821 0037 6619 0424"; // exemplo; virá do cadastro

export default function Perfil() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = getSession();
  const name = firstName(user);
  const bloodType = normalizeBloodType(user?.bloodType) ?? "A+";

  const [reminders, setReminders] = useState(true);
  const [urgentAlerts, setUrgentAlerts] = useState(true);

  const lastDonation = DONATIONS[0];
  const nextDate = nextEligibleDate(lastDonation);
  const eligible = startOfDay() >= nextDate;

  function signOut() {
    Alert.alert("Sair da conta", "Tem certeza que deseja sair?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", style: "destructive", onPress: () => router.replace("/") },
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
          <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.name ?? name}</Text>
          <Text style={styles.identitySub}>Doador do tipo {bloodType}</Text>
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
          <Text style={styles.cardKind}>Carteirinha do doador</Text>
        </View>

        <Text style={styles.cardName}>{user?.name ?? name}</Text>

        <View style={styles.cardBottom}>
          <View>
            <Text style={styles.cardLabel}>Nº de registro</Text>
            <Text style={styles.cardValue}>{CARD_NUMBER}</Text>
          </View>
          <View style={styles.cardBloodBox}>
            <Text style={styles.cardBlood}>{bloodType}</Text>
          </View>
        </View>

        <View style={styles.cardRing} />
      </LinearGradient>

      {/* elegibilidade */}
      <View style={[styles.statusCard, eligible ? styles.statusOk : styles.statusWait]}>
        <View style={[styles.statusIcon, { backgroundColor: eligible ? palette.success : palette.red }]}>
          <Feather name={eligible ? "check" : "clock"} size={16} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.statusTitle}>
            {eligible ? "Você está apto para doar" : "Ainda não é o momento"}
          </Text>
          <Text style={styles.statusText}>
            {eligible
              ? "Escolha uma unidade e agende sua próxima doação."
              : `Próxima doação liberada a partir de ${formatShortDate(nextDate)}.`}
          </Text>
        </View>
      </View>

      {/* métricas */}
      <View style={styles.metrics}>
        <Metric value={String(DONATIONS.length)} label="doações" />
        <Metric value={formatShortDate(lastDonation.date)} label="última doação" />
        <Metric value={bloodType} label="tipo" />
      </View>

      {/* histórico */}
      <Section title="Histórico">
        {DONATIONS.map((d, i) => (
          <View key={d.id} style={[styles.row, i > 0 && styles.rowBorder]}>
            <View style={styles.rowIcon}>
              <Feather name="droplet" size={15} color={palette.red} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{d.unitName}</Text>
              <Text style={styles.rowSub}>{formatShortDate(d.date)}</Text>
            </View>
          </View>
        ))}
      </Section>

      {/* configurações */}
      <Section title="Configurações">
        <SwitchRow icon="bell" label="Lembretes de doação" value={reminders} onChange={setReminders} />
        <SwitchRow icon="alert-circle" label="Alertas de urgência" value={urgentAlerts} onChange={setUrgentAlerts} />
        <NavRow icon="droplet" label="Tipo sanguíneo" onPress={() => router.push("/app/tip_sanguineo")} />
        <NavRow icon="map-pin" label="Unidades parceiras" onPress={() => router.push("/app/unidades")} />
      </Section>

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
}: {
  icon: IconName;
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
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
