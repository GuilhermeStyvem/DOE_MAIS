import { Feather } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Share,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { palette } from "../../constants/palette";
import { fonts } from "../../constants/theme";
import { sortUnitsByDistance } from "../../lib/geo";
import { AGENDA_URL } from "../../lib/links";
import { UnitsMap } from "../../components/UnitsMap";
import { getUnits, Unit } from "../../lib/units";

type SortMode = "distance" | "name";

export default function Unidades() {
  const insets = useSafeAreaInsets();
  const [sort, setSort] = useState<SortMode>("distance");
  const [search, setSearch] = useState("");
  const [unitRecords, setUnitRecords] = useState<Unit[]>([]);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<string>("Buscando GPS...");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserLocation = useCallback(async (showAlerts = false) => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        setLocationStatus("GPS não autorizado");
        setSort("name");
        if (showAlerts) {
          Alert.alert(
            "Localização desativada",
            "Permita o acesso à localização no navegador ou aparelho para ordenar por proximidade."
          );
        }
        return;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      });
      setLocationStatus("Ordenado pela sua localização");
      setSort("distance");
    } catch {
      setLocationStatus("GPS indisponível (mostrando A–Z)");
      setSort("name");
      if (showAlerts) {
        Alert.alert(
          "Localização indisponível",
          "Não foi possível obter sua localização agora. Exibindo em ordem alfabética."
        );
      }
    }
  }, []);

  const loadUnits = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getUnits(forceRefresh);
      setUnitRecords(data);
    } catch {
      setError("Não foi possível carregar os serviços. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUnits();
    void fetchUserLocation(false);
  }, [loadUnits, fetchUserLocation]);

  async function handleSortByNearest() {
    setSort("distance");
    if (!location) {
      await fetchUserLocation(true);
    }
  }

  const units = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? unitRecords.filter(
          (u) =>
            u.name.toLowerCase().includes(query) ||
            u.address.toLowerCase().includes(query)
        )
      : unitRecords;

    if (location && sort === "distance") {
      return sortUnitsByDistance(filtered, location);
    }
    return [...filtered].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }, [location, search, sort, unitRecords]);

  function openRoute(unit: Unit) {
    const destination =
      unit.latitude !== null && unit.longitude !== null
        ? `destination=${unit.latitude},${unit.longitude}`
        : `destination=${encodeURIComponent(unit.address)}`;
    const url = `https://www.google.com/maps/dir/?api=1&${destination}`;
    Linking.openURL(url).catch(() => Alert.alert("Não foi possível abrir o mapa."));
  }

  function callUnit(unit: Unit) {
    if (!unit.phone) {
      Alert.alert("Telefone indisponível", "Não há telefone cadastrado para este serviço.");
      return;
    }
    Linking.openURL(`tel:${unit.phone.replace(/\D/g, "")}`).catch(() =>
      Alert.alert("Não foi possível fazer a ligação.")
    );
  }

  function shareUnit(unit: Unit) {
    void Share.share({
      message: `Doe sangue! ${unit.name}\n${unit.address}\nHorário: ${unit.hours}\nTelefone: ${unit.phone}\nConfirme as informações com a unidade. Via DOE+`,
    });
  }

  function scheduleAt() {
    void Linking.openURL(AGENDA_URL);
  }

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.h1}>Unidades</Text>
        <Text style={styles.lead}>
          O agendamento é feito pelo canal oficial, fora do app.{"\n"}
          Serviços de hemoterapia no Distrito Federal ({locationStatus}). Entre em contato antes de se deslocar.
        </Text>

        <View style={styles.searchBox}>
          <Feather name="search" size={16} color={palette.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar por hospital ou região (ex: Asa Norte, Gama...)"
            placeholderTextColor={palette.faint}
            style={styles.searchInput}
          />
          {search.length > 0 ? (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={palette.muted} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.sortRow}>
          <SortChip
            label="Mais perto"
            active={sort === "distance"}
            onPress={() => void handleSortByNearest()}
          />
          <SortChip
            label="A–Z"
            active={sort === "name"}
            onPress={() => setSort("name")}
          />
          <Pressable
            onPress={() => {
              void loadUnits(true);
              void fetchUserLocation(false);
            }}
            accessibilityRole="button"
            accessibilityLabel="Atualizar serviços e localização"
            style={styles.refreshBtn}
          >
            <Feather name="refresh-cw" size={16} color={palette.redDeep} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.list,
          { paddingBottom: Math.max(insets.bottom, 16) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => {
              void loadUnits(true);
              void fetchUserLocation(false);
            }}
            tintColor={palette.red}
          />
        }
      >
        {loading && unitRecords.length === 0 ? (
          <ActivityIndicator color={palette.red} style={{ marginTop: 24 }} />
        ) : null}

        {error ? (
          <Pressable
            onPress={() => void loadUnits(true)}
            accessibilityRole="button"
            style={styles.emptyState}
          >
            <Text style={styles.emptyText}>{error}</Text>
            <Text style={styles.retryText}>Toque para tentar novamente</Text>
          </Pressable>
        ) : null}

        {!loading && !error && units.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              Nenhuma unidade encontrada para a busca informada.
            </Text>
          </View>
        ) : null}

        <UnitsMap units={units} selectedId={selectedId} user={location} />

        {units.map((unit) => (
          <Pressable key={unit.id} onPress={() => setSelectedId(unit.id)} accessibilityRole="button" accessibilityLabel={`Mostrar ${unit.name} no mapa`} style={[styles.card, selectedId === unit.id && { borderColor: palette.red }]}>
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
                  {unit.distanceKm === null || unit.distanceKm === undefined
                    ? "DF"
                    : `${unit.distanceKm.toFixed(1).replace(".", ",")} km`}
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
                onPress={() => shareUnit(unit)}
                accessibilityRole="button"
                accessibilityLabel={`Compartilhar ${unit.name}`}
                style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
              >
                <Feather name="share-2" size={16} color={palette.redDeep} />
              </Pressable>
              <Pressable
                onPress={() => scheduleAt()}
                accessibilityRole="button"
                accessibilityLabel="Agendar no canal oficial. O agendamento é feito fora do app."
                style={({ pressed }) => [styles.solidButton, pressed && styles.pressed]}
              >
                <Text style={[styles.solidText, { flexShrink: 1, textAlign: "center" }]}>Agendar no canal oficial</Text>
                <Feather name="arrow-right" size={15} color="#FFFFFF" />
              </Pressable>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function SortChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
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
  emptyText: {
    color: palette.muted,
    fontFamily: fonts.regular,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },
  retryText: { color: palette.red, fontFamily: fonts.bold, fontSize: 12 },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  h1: { color: palette.ink, fontFamily: fonts.serif, fontSize: 32, letterSpacing: -0.6 },
  lead: { marginTop: 4, color: palette.muted, fontFamily: fonts.regular, fontSize: 14 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 14,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
  },
  searchInput: {
    flex: 1,
    color: palette.ink,
    fontFamily: fonts.regular,
    fontSize: 13,
  },
  sortRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12 },
  refreshBtn: { padding: 8 },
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
  iconBox: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: palette.redSoft,
  },
  name: { color: palette.ink, fontFamily: fonts.bold, fontSize: 15 },
  address: { marginTop: 2, color: palette.muted, fontFamily: fonts.regular, fontSize: 12 },
  distancePill: {
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 99,
    backgroundColor: palette.redSoft,
  },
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
