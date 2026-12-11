import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { Redirect, Tabs } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View, type ColorValue } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../../constants/theme";
import { restoreSession } from "../../lib/session";

type IconName = React.ComponentProps<typeof Feather>["name"];

function tabIcon(name: IconName) {
  return function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return (
      <View style={[styles.pill, focused && styles.pillActive]}>
        <Feather name={name} size={18} color={color} />
      </View>
    );
  };
}

function campaignIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
  return (
    <View style={[styles.pill, focused && styles.pillActive]}>
      <MaterialCommunityIcons name="bullhorn-outline" size={20} color={color} />
    </View>
  );
}

export default function AppTabs() {
  const insets = useSafeAreaInsets();
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    restoreSession()
      .then((user) => setSignedIn(Boolean(user)))
      .catch(() => setSignedIn(false))
      .finally(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#98132C" />
      </View>
    );
  }
  if (!signedIn) return <Redirect href="/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarActiveTintColor: "#98132C",
        tabBarInactiveTintColor: "#A79792",
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 10 },
        tabBarStyle: {
          height: 60 + Math.max(insets.bottom, 6),
          backgroundColor: "rgba(255,253,250,0.97)",
          borderTopWidth: 1,
          borderTopColor: "rgba(80,42,42,0.08)",
          paddingTop: 6,
          paddingBottom: Math.max(insets.bottom, 6),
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
      <Tabs.Screen name="campanhas" options={{ title: "Campanhas", tabBarIcon: campaignIcon }} />
      <Tabs.Screen name="tip_sanguineo" options={{ title: "Sangue", tabBarIcon: tabIcon("droplet") }} />
      <Tabs.Screen name="perfil" options={{ title: "Perfil", tabBarIcon: tabIcon("user") }} />
      <Tabs.Screen name="sobre" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  pill: { width: 38, height: 29, alignItems: "center", justifyContent: "center", borderRadius: 14 },
  pillActive: { backgroundColor: "#F4E2E3" },
});
