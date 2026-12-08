import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { palette } from "../../constants/palette";
import { fonts } from "../../constants/theme";
import {
  buildMonthGrid,
  formatLongDate,
  isBookableDay,
  isSameDay,
  MONTHS,
  startOfDay,
  WEEKDAYS,
} from "../../lib/donation";
import { getUnits, Unit } from "../../lib/units";
import { getDonationPlan, saveDonationPlan } from "../../lib/local-data";
import { getSession } from "../../lib/session";

const MAX_MONTH_OFFSET = 2; // acompanha a janela de 60 dias

export default function Agenda() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ unit?: string }>();

  const [units, setUnits] = useState<Unit[]>([]);
  const [unitId, setUnitId] = useState<string | null>(params.unit ?? null);
  const [loadError, setLoadError] = useState(false);
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const email = getSession()?.email ?? "";

  useEffect(() => {
    getUnits().then(setUnits).catch(() => setLoadError(true));
    if (email) {
      getDonationPlan(email).then((plan) => {
        if (!params.unit && plan.unitId) setUnitId(plan.unitId);
        if (plan.selectedDate) setSelectedDate(new Date(plan.selectedDate));
      });
    }
  }, [email, params.unit]);

  const today = startOfDay();
  const viewDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const cells = buildMonthGrid(viewDate.getFullYear(), viewDate.getMonth());
  const unit = units.find((u) => u.id === unitId) ?? null;
  const canConfirm = Boolean(unit?.phone && selectedDate);

  function pickUnit(id: string) {
    setUnitId(id);
    if (email) void saveDonationPlan(email, { unitId: id, selectedDate: selectedDate?.toISOString() ?? null });
  }

  function pickDate(date: Date) {
    setSelectedDate(date);
    if (email) void saveDonationPlan(email, { unitId, selectedDate: date.toISOString() });
  }

  async function confirmByPhone() {
    if (!unit?.phone || !selectedDate) return;
    const phone = unit.phone.replace(/\D/g, "");
    try {
      await Linking.openURL(`tel:${phone}`);
    } catch {
      Alert.alert("Não foi possível ligar", "Use o telefone exibido na tela de Unidades para confirmar sua data.");
    }
  }

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.h1}>Planejar doação</Text>
        <Text style={styles.lead}>Escolha uma unidade e um dia de preferência. Confirme a disponibilidade diretamente com o serviço.</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 16) + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. unidade */}
        <Step number={1} title="Unidade" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.unitRow}>
          {units.map((u) => {
            const active = u.id === unitId;
            return (
              <Pressable
                key={u.id}
                onPress={() => pickUnit(u.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.unitChip, active && styles.unitChipActive]}
              >
                <Text style={[styles.unitChipText, active && styles.unitChipTextActive]} numberOfLines={1}>
                  {u.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {loadError ? <Text style={styles.emptyText}>Não foi possível carregar as unidades. Volte à aba Unidades e tente atualizar.</Text> : null}

        {/* 2. calendário para planejar uma data */}
        <Step number={2} title="Dia de preferência" />
        <View style={styles.calendar}>
          <View style={styles.monthBar}>
            <Pressable
              onPress={() => setMonthOffset((m) => m - 1)}
              disabled={monthOffset === 0}
              hitSlop={10}
              accessibilityLabel="Mês anterior"
              style={[styles.navButton, monthOffset === 0 && styles.navDisabled]}
            >
              <Feather name="chevron-left" size={18} color={palette.ink} />
            </Pressable>
            <Text style={styles.monthTitle}>
              {MONTHS[viewDate.getMonth()]} de {viewDate.getFullYear()}
            </Text>
            <Pressable
              onPress={() => setMonthOffset((m) => m + 1)}
              disabled={monthOffset >= MAX_MONTH_OFFSET}
              hitSlop={10}
              accessibilityLabel="Próximo mês"
              style={[styles.navButton, monthOffset >= MAX_MONTH_OFFSET && styles.navDisabled]}
            >
              <Feather name="chevron-right" size={18} color={palette.ink} />
            </Pressable>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS.map((d, i) => (
              <Text key={i} style={styles.weekday}>{d}</Text>
            ))}
          </View>

          <View style={styles.daysGrid}>
            {cells.map((date, i) => {
              if (!date) return <View key={`empty-${i}`} style={styles.dayCell} />;
              const bookable = isBookableDay(date);
              const selected = !!selectedDate && isSameDay(date, selectedDate);
              const isToday = isSameDay(date, today);
              return (
                <Pressable
                  key={date.getTime()}
                  onPress={() => pickDate(date)}
                  disabled={!bookable}
                  accessibilityRole="button"
                  accessibilityState={{ selected, disabled: !bookable }}
                  style={styles.dayCell}
                >
                  <View
                    style={[
                      styles.dayBubble,
                      isToday && !selected && styles.dayToday,
                      selected && styles.dayBubbleSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        !bookable && styles.dayTextDisabled,
                        selected && styles.dayTextSelected,
                      ]}
                    >
                      {date.getDate()}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.calendarHint}>Escolha uma data nos próximos 60 dias. Este app ainda não consulta vagas nem confirma reservas.</Text>
        </View>

        <Step number={3} title="Confirmar com a unidade" />
        <View style={styles.emptyBox}>
          <Feather name="phone" size={16} color={palette.muted} />
          <Text style={styles.emptyText}>
            {unit?.phone
              ? `Ligue para ${unit.name} para confirmar atendimento, horário e sua data de preferência.`
              : "Selecione um serviço com telefone cadastrado para confirmar sua visita."}
          </Text>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* rodapé */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Text style={styles.footerSummary} numberOfLines={1}>
          {canConfirm && selectedDate && unit
            ? `${formatLongDate(selectedDate)} · ${unit.name}`
            : "Escolha uma unidade e uma data"}
        </Text>
        <Pressable
          onPress={() => void confirmByPhone()}
          disabled={!canConfirm}
          accessibilityRole="button"
          style={[styles.primaryButton, !canConfirm && styles.primaryButtonDisabled]}
        >
          <Text style={styles.primaryButtonText}>Ligar para confirmar</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Step({ number, title }: { number: number; title: string }) {
  return (
    <View style={styles.stepRow}>
      <View style={styles.stepBadge}>
        <Text style={styles.stepBadgeText}>{number}</Text>
      </View>
      <Text style={styles.stepTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: palette.canvas },

  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  h1: { color: palette.ink, fontFamily: fonts.serif, fontSize: 32, letterSpacing: -0.6 },
  lead: { marginTop: 4, color: palette.muted, fontFamily: fonts.regular, fontSize: 14 },
  content: { paddingHorizontal: 20, paddingTop: 8 },

  stepRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 22, marginBottom: 12 },
  stepBadge: { width: 24, height: 24, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: palette.red },
  stepBadgeText: { color: "#FFFFFF", fontFamily: fonts.extrabold, fontSize: 12 },
  stepTitle: { color: palette.ink, fontFamily: fonts.bold, fontSize: 15 },

  unitRow: { gap: 8, paddingRight: 20 },
  unitChip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
    maxWidth: 220,
  },
  unitChipActive: { backgroundColor: palette.red, borderColor: palette.red },
  unitChipText: { color: palette.ink, fontFamily: fonts.bold, fontSize: 13 },
  unitChipTextActive: { color: "#FFFFFF" },

  calendar: {
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
  },
  monthBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  monthTitle: { color: palette.ink, fontFamily: fonts.serif, fontSize: 18, textTransform: "capitalize" },
  navButton: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: palette.line,
  },
  navDisabled: { opacity: 0.35 },
  weekRow: { flexDirection: "row", marginBottom: 6 },
  weekday: { width: "14.2857%", textAlign: "center", color: palette.faint, fontFamily: fonts.extrabold, fontSize: 11 },
  daysGrid: { flexDirection: "row", flexWrap: "wrap" },
  dayCell: { width: "14.2857%", aspectRatio: 1, alignItems: "center", justifyContent: "center" },
  dayBubble: { width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 18 },
  dayBubbleSelected: { backgroundColor: palette.red },
  dayToday: { borderWidth: 1, borderColor: palette.red },
  dayText: { color: palette.ink, fontFamily: fonts.bold, fontSize: 14 },
  dayTextDisabled: { color: palette.faint, textDecorationLine: "line-through" },
  dayTextSelected: { color: "#FFFFFF" },
  calendarHint: { marginTop: 10, color: palette.muted, fontFamily: fonts.regular, fontSize: 11, textAlign: "center" },

  slotsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  slot: {
    width: "31%",
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
  },
  slotActive: { backgroundColor: palette.red, borderColor: palette.red },
  slotText: { color: palette.ink, fontFamily: fonts.bold, fontSize: 14 },
  slotTextActive: { color: "#FFFFFF" },

  emptyBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#F5F1F0",
  },
  emptyText: { flex: 1, color: palette.muted, fontFamily: fonts.regular, fontSize: 13 },

  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 8,
    borderTopWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
  },
  footerSummary: { color: palette.muted, fontFamily: fonts.regular, fontSize: 12, textAlign: "center" },
  primaryButton: {
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: palette.red,
  },
  primaryButtonDisabled: { backgroundColor: palette.faint },
  primaryButtonText: { color: "#FFFFFF", fontFamily: fonts.extrabold, fontSize: 15 },
  ghostButton: { height: 48, alignItems: "center", justifyContent: "center", marginTop: 8 },
  ghostButtonText: { color: palette.redDeep, fontFamily: fonts.extrabold, fontSize: 14 },

  // sucesso
  successPage: { paddingHorizontal: 24 },
  successIcon: {
    alignSelf: "center",
    width: 84,
    height: 84,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 42,
    backgroundColor: palette.success,
    shadowColor: palette.success,
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  successTitle: { marginTop: 22, textAlign: "center", color: palette.ink, fontFamily: fonts.serif, fontSize: 30, letterSpacing: -0.5 },
  successText: { marginTop: 8, textAlign: "center", color: palette.muted, fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  summary: {
    marginTop: 28,
    padding: 18,
    gap: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#CDEBD9",
    backgroundColor: palette.successSoft,
  },
  summaryRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  summaryIcon: { width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: 16, backgroundColor: "#FFFFFF" },
  summaryText: { flex: 1, color: palette.ink, fontFamily: fonts.bold, fontSize: 14 },
});
