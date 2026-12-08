import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

// Porte do not-found.tsx da versão web (mesmo texto e mesmas cores do template).
export default function NotFound() {
  return (
    <View style={styles.page}>
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={styles.title}>Page Not Found</Text>
      <Text style={styles.text}>The page you&apos;re looking for doesn&apos;t exist or has been moved.</Text>
      <Link href="/" style={styles.link}>
        ← Back to Home
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, backgroundColor: "#FFFFFF" },
  title: { fontSize: 30, fontWeight: "600", letterSpacing: -0.5, color: "#18181B" },
  text: { marginTop: 16, color: "#52525B", textAlign: "center" },
  link: { marginTop: 24, color: "#2563EB", fontWeight: "500" },
});
