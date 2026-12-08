import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// -----------------------------------------------------------------------------
// Base de Dados de Compatibilidade Sanguínea
// -----------------------------------------------------------------------------
type BloodTypeKey = "O−" | "O+" | "A−" | "A+" | "B−" | "B+" | "AB−" | "AB+";

interface BloodInfo {
  giveTo: BloodTypeKey[];
  receiveFrom: BloodTypeKey[];
  badge?: string;
}

const BLOOD_TYPES_LIST: BloodTypeKey[] = [
  "O−",
  "O+",
  "A−",
  "A+",
  "B−",
  "B+",
  "AB−",
  "AB+",
];

const COMPATIBILITY_DATA: Record<BloodTypeKey, BloodInfo> = {
  "O−": {
    giveTo: ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"],
    receiveFrom: ["O−"],
    badge: "Doador Universal 🌟",
  },
  "O+": {
    giveTo: ["O+", "A+", "B+", "AB+"],
    receiveFrom: ["O−", "O+"],
  },
  "A−": {
    giveTo: ["A−", "A+", "AB−", "AB+"],
    receiveFrom: ["O−", "A−"],
  },
  "A+": {
    giveTo: ["A+", "AB+"],
    receiveFrom: ["O−", "O+", "A−", "A+"],
  },
  "B−": {
    giveTo: ["B−", "B+", "AB−", "AB+"],
    receiveFrom: ["O−", "B−"],
  },
  "B+": {
    giveTo: ["B+", "AB+"],
    receiveFrom: ["O−", "O+", "B−", "B+"],
  },
  "AB−": {
    giveTo: ["AB−", "AB+"],
    receiveFrom: ["O−", "A−", "B−", "AB−"],
  },
  "AB+": {
    giveTo: ["AB+"],
    receiveFrom: ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"],
    badge: "Receptor Universal 🌟",
  },
};

// -----------------------------------------------------------------------------
// Componente da Página
// -----------------------------------------------------------------------------
export default function TiposSanguineos() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedType, setSelectedType] = useState<BloodTypeKey>("O+");

  const currentData = COMPATIBILITY_DATA[selectedType];

  return (
    <View style={styles.container}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <Pressable onPress={() => router.navigate("/app")} style={styles.backButton}>
          <Feather name="arrow-left" size={22} color="#7A0F16" />
          <Text style={styles.backText}>Voltar</Text>
        </Pressable>
        <Text style={styles.title}>Calculadora de Compatibilidade</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 16) + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Seção 1: Seleção do Tipo Sanguíneo */}
        <View style={styles.selectorCard}>
          <Text style={styles.selectorTitle}>Qual é o seu tipo sanguíneo?</Text>
          <Text style={styles.selectorSubtitle}>
            Toque abaixo para verificar com quem você é compatível
          </Text>

          <View style={styles.gridSelector}>
            {BLOOD_TYPES_LIST.map((type) => {
              const isSelected = selectedType === type;
              return (
                <Pressable
                  key={type}
                  onPress={() => setSelectedType(type)}
                  style={[
                    styles.typeChip,
                    isSelected && styles.typeChipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.typeChipText,
                      isSelected && styles.typeChipTextSelected,
                    ]}
                  >
                    {type}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Seção 2: Resultado de Compatibilidade */}
        <View style={styles.resultCard}>
          <View style={styles.resultHeader}>
            <View style={styles.bloodBadge}>
              <Text style={styles.bloodBadgeText}>{selectedType}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.resultTitle}>
                Compatibilidade do Tipo {selectedType}
              </Text>
              {currentData.badge && (
                <Text style={styles.specialBadge}>{currentData.badge}</Text>
              )}
            </View>
          </View>

          {/* Você Pode Doar Para */}
          <View style={styles.compatBox}>
            <View style={styles.compatBoxHeader}>
              <Feather name="upload" size={18} color="#B3161F" />
              <Text style={styles.compatBoxTitle}>Pode doar para:</Text>
            </View>
            <View style={styles.tagsRow}>
              {currentData.giveTo.map((item) => (
                <View key={item} style={styles.tagDonate}>
                  <Text style={styles.tagTextDonate}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Você Pode Receber De */}
          <View style={styles.compatBox}>
            <View style={styles.compatBoxHeader}>
              <Feather name="download" size={18} color="#1A1A1A" />
              <Text style={styles.compatBoxTitle}>Pode receber de:</Text>
            </View>
            <View style={styles.tagsRow}>
              {currentData.receiveFrom.map((item) => (
                <View key={item} style={styles.tagReceive}>
                  <Text style={styles.tagTextReceive}>{item}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Seção 3: Tabela Geral de Todos os Tipos */}
        <View style={styles.tableSection}>
          <Text style={styles.tableSectionTitle}>
            Tabela Geral de Compatibilidade
          </Text>
          <Text style={styles.tableSectionSubtitle}>
            Visão consolidada de doação e recepção para todos os grupos sanguíneos
          </Text>

          {BLOOD_TYPES_LIST.map((type) => {
            const info = COMPATIBILITY_DATA[type];
            return (
              <View key={type} style={styles.tableRowCard}>
                <View style={styles.tableRowHeader}>
                  <View style={styles.tableTypeCircle}>
                    <Text style={styles.tableTypeCircleText}>{type}</Text>
                  </View>
                  {info.badge && (
                    <Text style={styles.tableBadgeText}>{info.badge}</Text>
                  )}
                </View>

                <View style={styles.tableDetailGroup}>
                  <Text style={styles.tableDetailLabel}>
                    <Text style={{ fontWeight: "700", color: "#B3161F" }}>
                      Doa para:{" "}
                    </Text>
                    {info.giveTo.join(", ")}
                  </Text>

                  <Text style={styles.tableDetailLabel}>
                    <Text style={{ fontWeight: "700", color: "#1A1A1A" }}>
                      Recebe de:{" "}
                    </Text>
                    {info.receiveFrom.join(", ")}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Estilos
// -----------------------------------------------------------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingTop: Platform.OS === "ios" ? 56 : 28,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderColor: "#ECECEC",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginRight: 16,
  },
  backText: {
    color: "#7A0F16",
    fontWeight: "600",
    fontSize: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  // Selector
  selectorCard: {
    backgroundColor: "#FDF3F3",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#ECECEC",
  },
  selectorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#7A0F16",
    marginBottom: 4,
  },
  selectorSubtitle: {
    fontSize: 13,
    color: "#5C5C5C",
    marginBottom: 16,
  },
  gridSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  typeChip: {
    width: "22%",
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ECECEC",
  },
  typeChipSelected: {
    backgroundColor: "#E11D2E",
    borderColor: "#E11D2E",
  },
  typeChipText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  typeChipTextSelected: {
    color: "#FFFFFF",
  },

  // Result Card
  resultCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#ECECEC",
    marginBottom: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderColor: "#ECECEC",
    marginBottom: 16,
  },
  bloodBadge: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#B3161F",
    alignItems: "center",
    justifyContent: "center",
  },
  bloodBadgeText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
  },
  resultTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  specialBadge: {
    fontSize: 12,
    fontWeight: "700",
    color: "#B3161F",
    marginTop: 2,
  },
  compatBox: {
    marginBottom: 16,
  },
  compatBoxHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  compatBoxTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagDonate: {
    backgroundColor: "#FDF3F3",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#F5A3A9",
  },
  tagTextDonate: {
    color: "#B3161F",
    fontWeight: "700",
    fontSize: 13,
  },
  tagReceive: {
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ECECEC",
  },
  tagTextReceive: {
    color: "#1A1A1A",
    fontWeight: "700",
    fontSize: 13,
  },

  // Table Section
  tableSection: {
    gap: 12,
  },
  tableSectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  tableSectionSubtitle: {
    fontSize: 13,
    color: "#5C5C5C",
    marginBottom: 8,
  },
  tableRowCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#ECECEC",
  },
  tableRowHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  tableTypeCircle: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#7A0F16",
    alignItems: "center",
    justifyContent: "center",
  },
  tableTypeCircleText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  tableBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#B3161F",
  },
  tableDetailGroup: {
    gap: 4,
  },
  tableDetailLabel: {
    fontSize: 13,
    color: "#5C5C5C",
  },
});
