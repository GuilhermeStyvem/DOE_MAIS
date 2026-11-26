import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { palette } from "../../constants/palette";
import { fonts } from "../../constants/theme";
import { sortUnitsByDistance } from "../../lib/geo";
import { getUnits, Unit } from "../../lib/units";

type SortMode = "distance" | "name";

export default function Unidades() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [sort, setSort] = useState<SortMode>("name");
  const [unitRecords, setUnitRecords] = useState<Unit[]>([]);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUnits = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      setUnitRecords(await getUnits(forceRefresh));
    } catch {
      setError("Não foi possível carregar os serviços do CNES. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Loading starts from an external request and updates these screen states when it resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadUnits();
  }, [loadUnits]);

  async function sortByNearest() {
    setSort("distance");
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        Alert.alert("Localização desativada", "Permita o acesso à localização para ordenar os serviços por proximidade.");
        return;
      }
      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLocation({ latitude: current.coords.latitude, longitude: current.coords.longitude });
    } catch {
      Alert.alert("Localização indisponível", "Não foi possível obter sua localização. Você ainda pode ver a lista em ordem alfabética.");
      setSort("name");
    }
  }

  const units = useMemo(
    () => {
      const ordered = location && sort === "distance" ? sortUnitsByDistance(unitRecords, location) : [...unitRecords];
      if (sort === "name" || !location) return ordered.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
      return ordered;
    },
    [location, sort, unitRecords],
  );

  function openRoute(unit: Unit) {
    const destination = unit.latitude !== null && unit.longitude !== null
      ? `destination=${unit.latitude},${unit.longitude}`
      : `destination=${encodeURIComponent(unit.address)}`;
    const url = `https://www.google.com/maps/dir/?api=1&${destination}`;
    Linking.openURL(url).catch(() => Alert.alert("Não foi possível abrir o mapa."));
  }

  function callUnit(unit: Unit) {
    if (!unit.phone) {
      Alert.alert("Telefone indisponível", "O CNES não informa um telefone para este serviço.");
      return;
    }
    Linking.openURL(`tel:${unit.phone.replace(/\D/g, "")}`).catch(() =>
      Alert.alert("Não foi possível fazer a ligação."),
    );
  }

  function scheduleAt(unit: Unit) {
    router.push({ pathname: "/app/agenda", params: { unit: unit.id } });
  }

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.h1}>Unidades</Text>
        <Text style={styles.lead}>Serviços de hemoterapia do CNES no Distrito Federal. Cadastro pode estar desatualizado; ligue antes. Distância aproximada em linha reta.</Text>

        <View style={styles.sortRow}>
          <SortChip label="Mais perto" active={sort === "distance"} onPress={() => void sortByNearest()} />
          <SortChip label="A–Z" active={sort === "name"} onPress={() => setSort("name")} />
          <Pressable onPress={() => void loadUnits(true)} accessibilityRole="button" accessibilityLabel="Atualizar serviços">
            <Feather name="refresh-cw" size={16} color={palette.redDeep} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.list, { paddingBottom: Math.max(insets.bottom, 16) + 24 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void loadUnits(true)} tintColor={palette.red} />}
      >
        {loading && unitRecords.length === 0 ? <ActivityIndicator color={palette.red} /> : null}
        {error ? (
          <Pressable onPress={() => void loadUnits(true)} accessibilityRole="button" style={styles.emptyState}>
            <Text style={styles.emptyText}>{error}</Text>
            <Text style={styles.retryText}>Toque para tentar novamente</Text>
          </Pressable>
        ) : null}
        {!loading && !error && unitRecords.length === 0 ? (
          <View style={styles.emptyState}><Text style={styles.emptyText}>Nenhum serviço ativo encontrado para esta região.</Text></View>
        ) : null}
        {units.map((unit) => (
          <View key={unit.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.iconBox}>
                <Feather name="map-pin" size={18} color={palette.red} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{unit.name}</Text>
                <Text style={styles.address}>{unit.address}</Text>
              </View>
              <View style={styles.distancePill}>
                <Text style={styles.distanceText}>
                  {unit.distanceKm === null ? "CNES" : `${unit.distanceKm.toFixed(1).replace(".", ",")} km`}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Feather name="clock" size={13} color={palette.muted} />
              <Text style={styles.infoText}>{unit.hours}</Text>
            </View>
            <View style={styles.tagRow}>
              <Text style={styles.tag}>{unit.tag}</Text>
            </View>

            <View style={styles.actions}>
              <Pressable
                onPress={() => openRoute(unit)}
                accessibilityRole="button"
                accessibilityLabel={`Traçar rota até ${unit.name}`}
                style={({ pressed }) => [styles.outlineButton, pressed && styles.pressed]}
              >
                <Feather name="navigation" size={15} color={palette.redDeep} />
                <Text style={styles.outlineText}>Rota</Text>
              </Pressable>
              <Pressable
                onPress={() => callUnit(unit)}
                accessibilityRole="button"
                accessibilityLabel={`Ligar para ${unit.name}`}
                style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
              >
                <Feather name="phone" size={16} color={palette.redDeep} />
              </Pressable>
              <Pressable
                onPress={() => scheduleAt(unit)}
                accessibilityRole="button"
                accessibilityLabel={`Agendar em ${unit.name}`}
                style={({ pressed }) => [styles.solidButton, pressed && styles.pressed]}
              >
                <Text style={styles.solidText}>Planejar</Text>
                <Feather name="arrow-right" size={15} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function SortChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[styles.sortChip, active && styles.sortChipActive]}
    >
      <Text style={[styles.sortText, active && styles.sortTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: palette.canvas },
  emptyState: { alignItems: "center", gap: 8, paddingVertical: 30, paddingHorizontal: 18 },
  emptyText: { color: palette.muted, fontFamily: fonts.regular, fontSize: 13, textAlign: "center", lineHeight: 20 },
  retryText: { color: palette.red, fontFamily: fonts.bold, fontSize: 12 },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  h1: { color: palette.ink, fontFamily: fonts.serif, fontSize: 32, letterSpacing: -0.6 },
  lead: { marginTop: 4, color: palette.muted, fontFamily: fonts.regular, fontSize: 14 },
  sortRow: { flexDirection: "row", gap: 8, marginTop: 16 },
  sortChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
  },
  sortChipActive: { backgroundColor: palette.redSoft, borderColor: "#F5A3A9" },
  sortText: { color: palette.muted, fontFamily: fonts.bold, fontSize: 13 },
  sortTextActive: { color: palette.redDeep },

  list: { paddingHorizontal: 20, paddingTop: 12, gap: 14 },
  card: {
    padding: 16,
    gap: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
  },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  iconBox: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: palette.redSoft },
  name: { color: palette.ink, fontFamily: fonts.bold, fontSize: 15 },
  address: { marginTop: 2, color: palette.muted, fontFamily: fonts.regular, fontSize: 12 },
  distancePill: { paddingVertical: 4, paddingHorizontal: 9, borderRadius: 99, backgroundColor: palette.redSoft },
  distanceText: { color: palette.redDeep, fontFamily: fonts.extrabold, fontSize: 11 },

  infoRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  infoText: { color: palette.ink, fontFamily: fonts.regular, fontSize: 13 },
  tagRow: { flexDirection: "row" },
  tag: {
    overflow: "hidden",
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 8,
    color: "#3F7A58",
    backgroundColor: palette.successSoft,
    fontFamily: fonts.extrabold,
    fontSize: 11,
  },

  actions: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  outlineButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#F5A3A9",
  },
  outlineText: { color: palette.redDeep, fontFamily: fonts.extrabold, fontSize: 13 },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.line,
  },
  solidButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 44,
    borderRadius: 14,
    backgroundColor: palette.red,
  },
  solidText: { color: "#FFFFFF", fontFamily: fonts.extrabold, fontSize: 13 },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
});
