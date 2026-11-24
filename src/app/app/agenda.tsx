import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import type { ComponentProps } from "react";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { palette } from "../../constants/palette";
import { fonts } from "../../constants/theme";
import {
  buildMonthGrid,
  formatLongDate,
  getAvailableSlots,
  isBookableDay,
  isSameDay,
  MONTHS,
  startOfDay,
  Unit,
  UNITS,
  WEEKDAYS,
} from "../../lib/donation";

type IconName = ComponentProps<typeof Feather>["name"];

interface Booking {
  unit: Unit;
  date: Date;
  time: string;
}

const MAX_MONTH_OFFSET = 2; // acompanha a janela de 60 dias

export default function Agenda() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ unit?: string }>();

  const [unitId, setUnitId] = useState<string | null>(
    UNITS.find((u) => u.id === params.unit)?.id ?? null,
  );
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);

  const today = startOfDay();
  const viewDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const cells = buildMonthGrid(viewDate.getFullYear(), viewDate.getMonth());
  const unit = UNITS.find((u) => u.id === unitId) ?? null;
  const slots = selectedDate && unit ? getAvailableSlots(selectedDate, unit.id) : [];
  const canConfirm = !!unit && !!selectedDate && !!selectedTime;

  function pickUnit(id: string) {
    setUnitId(id);
    setSelectedTime(null);
  }

  function pickDate(date: Date) {
    setSelectedDate(date);
    setSelectedTime(null);
  }

  function confirm() {
    if (!unit || !selectedDate || !selectedTime) return;
    setBooking({ unit, date: selectedDate, time: selectedTime });
  }

  function reset() {
    setBooking(null);
    setSelectedDate(null);
    setSelectedTime(null);
  }

  // Tela de sucesso (feedback verde)
  if (booking) {
    return (
      <View style={[styles.page, styles.successPage, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.successIcon}>
          <Feather name="check" size={38} color="#FFFFFF" />
        </View>
        <Text style={styles.successTitle}>Doação agendada</Text>
        <Text style={styles.successText}>
          Leve um documento com foto e chegue 10 minutos antes do horário.
        </Text>

        <View style={styles.summary}>
          <SummaryRow icon="map-pin" text={booking.unit.name} />
          <SummaryRow icon="calendar" text={formatLongDate(booking.date)} />
          <SummaryRow icon="clock" text={booking.time} />
        </View>

        <View style={{ flex: 1 }} />

        <Pressable style={styles.primaryButton} onPress={() => router.replace("/app")} accessibilityRole="button">
          <Text style={styles.primaryButtonText}>Voltar ao início</Text>
        </Pressable>
        <Pressable onPress={reset} style={styles.ghostButton} accessibilityRole="button">
          <Text style={styles.ghostButtonText}>Agendar outra doação</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.h1}>Agendar doação</Text>
        <Text style={styles.lead}>Escolha a unidade, o dia e o horário.</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* 1. unidade */}
        <Step number={1} title="Unidade" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.unitRow}>
          {UNITS.map((u) => {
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

        {/* 2. calendário */}
        <Step number={2} title="Dia" />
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
          <Text style={styles.calendarHint}>Atendemos de segunda a sábado, em até 60 dias.</Text>
        </View>

        {/* 3. horário */}
        <Step number={3} title="Horário" />
        {!selectedDate || !unit ? (
          <View style={styles.emptyBox}>
            <Feather name="info" size={16} color={palette.muted} />
            <Text style={styles.emptyText}>
              {!unit ? "Escolha uma unidade para ver os horários." : "Escolha um dia para ver os horários livres."}
            </Text>
          </View>
        ) : slots.length === 0 ? (
          <View style={styles.emptyBox}>
            <Feather name="slash" size={16} color={palette.muted} />
            <Text style={styles.emptyText}>Sem horários livres neste dia. Tente outra data.</Text>
          </View>
        ) : (
          <View style={styles.slotsGrid}>
            {slots.map((time) => {
              const active = time === selectedTime;
              return (
                <Pressable
                  key={time}
                  onPress={() => setSelectedTime(time)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[styles.slot, active && styles.slotActive]}
                >
                  <Text style={[styles.slotText, active && styles.slotTextActive]}>{time}</Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* rodapé */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Text style={styles.footerSummary} numberOfLines={1}>
          {canConfirm && selectedDate
            ? `${selectedDate.getDate()} de ${MONTHS[selectedDate.getMonth()]} · ${selectedTime}`
            : "Complete as etapas para confirmar"}
        </Text>
        <Pressable
          onPress={confirm}
          disabled={!canConfirm}
          accessibilityRole="button"
          style={[styles.primaryButton, !canConfirm && styles.primaryButtonDisabled]}
        >
          <Text style={styles.primaryButtonText}>Confirmar agendamento</Text>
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

function SummaryRow({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={styles.summaryRow}>
      <View style={styles.summaryIcon}>
        <Feather name={icon} size={16} color={palette.success} />
      </View>
      <Text style={styles.summaryText}>{text}</Text>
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
