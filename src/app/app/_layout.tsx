import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { StyleSheet, View } from "react-native";
import { colors, fonts } from "../../constants/theme";

type IconName = React.ComponentProps<typeof Feather>["name"];

function tabIcon(name: IconName) {
  return function TabIcon({ color, focused }: { color: string; focused: boolean }) {
    return (
      <View style={[styles.pill, focused && styles.pillActive]}>
        <Feather name={name} size={18} color={color} />
      </View>
    );
  };
}

// Barra de baixo do app (.bottom-nav): Início, Unidades, Agenda, Perfil.
export default function AppTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarActiveTintColor: "#98132C",
        tabBarInactiveTintColor: "#A79792",
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 10 },
        tabBarStyle: {
          backgroundColor: "rgba(255,253,250,0.97)",
          borderTopWidth: 1,
          borderTopColor: "rgba(80,42,42,0.08)",
          paddingTop: 8,
          elevation: 12,
          shadowColor: "#462525",
          shadowOffset: { width: 0, height: -10 },
          shadowOpacity: 0.06,
          shadowRadius: 15,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Início", tabBarIcon: tabIcon("home") }} />
      <Tabs.Screen name="unidades" options={{ title: "Unidades", tabBarIcon: tabIcon("map-pin") }} />
      <Tabs.Screen name="agenda" options={{ title: "Agenda", tabBarIcon: tabIcon("calendar") }} />
      <Tabs.Screen name="perfil" options={{ title: "Perfil", tabBarIcon: tabIcon("user") }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  pill: { width: 38, height: 29, alignItems: "center", justifyContent: "center", borderRadius: 14 },
  pillActive: { backgroundColor: "#F4E2E3" },
});
