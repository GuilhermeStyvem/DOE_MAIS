import BackButton from "../components/BackButton";
import { Link } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Brand from "../components/Brand";
import { colors, fonts } from "../constants/theme";
import { requestPasswordReset } from "../lib/auth";
import { validEmail } from "../lib/validation";

export default function ForgotPassword() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    const normalizedEmail = email.trim().toLowerCase();
    setError(null);
    setMessage(null);
    if (!validEmail(normalizedEmail)) {
      setError("Informe um e-mail válido.");
      return;
    }
    if (newPassword.length < 8) {
      setError("A nova senha precisa ter pelo menos 8 caracteres.");
      return;
    }

    setLoading(true);
    try {
      const result = await requestPasswordReset(normalizedEmail, newPassword);
      setMessage(result.message);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Não foi possível solicitar a redefinição.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 12) + 32 }]}
        keyboardShouldPersistTaps="handled"
      >
        <BackButton />
        <Brand />
        <Text style={styles.title}>Recuperar acesso</Text>
        <Text style={styles.description}>No modo local, a senha pode ser redefinida neste aparelho. Essa alteração não verifica a propriedade do e-mail.</Text>
        <Text style={styles.label}>E-mail</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          placeholder="voce@email.com"
          placeholderTextColor={colors.faintest}
          style={styles.input}
          accessibilityLabel="E-mail"
        />
        <Text style={styles.label}>Nova senha</Text>
        <TextInput
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          placeholder="Pelo menos 8 caracteres"
          placeholderTextColor={colors.faintest}
          style={styles.input}
          accessibilityLabel="Nova senha"
        />
        {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
        {message ? <Text style={styles.message} accessibilityRole="alert">{message}</Text> : null}
        <Pressable onPress={() => void submit()} disabled={loading} style={[styles.button, loading && styles.disabled]} accessibilityRole="button">
          {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Atualizar senha neste aparelho</Text>}
        </Pressable>
        <Link href="/login" asChild>
          <Pressable style={styles.back} accessibilityRole="link">
            <Text style={styles.backText}>Voltar para entrar</Text>
          </Pressable>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 25, paddingVertical: 32, gap: 12 },
  title: { marginTop: 30, color: colors.ink, fontFamily: fonts.serif, fontSize: 34 },
  description: { marginBottom: 18, color: colors.muted, fontFamily: fonts.regular, fontSize: 14, lineHeight: 22 },
  label: { color: colors.label, fontFamily: fonts.extrabold, fontSize: 11 },
  input: { paddingVertical: 14, paddingHorizontal: 13, borderWidth: 1, borderColor: colors.lineInput, borderRadius: 13, backgroundColor: colors.inputBg, color: colors.inputInk, fontFamily: fonts.regular, fontSize: 14 },
  error: { padding: 10, borderRadius: 10, backgroundColor: colors.errorBg, color: colors.crimson, fontFamily: fonts.bold, fontSize: 12 },
  message: { padding: 10, borderRadius: 10, backgroundColor: "#ECF6EF", color: "#27613D", fontFamily: fonts.regular, fontSize: 12, lineHeight: 18 },
  button: { alignItems: "center", justifyContent: "center", minHeight: 48, marginTop: 8, paddingHorizontal: 17, borderRadius: 14, backgroundColor: colors.crimson },
  disabled: { opacity: 0.7 },
  buttonText: { color: colors.white, fontFamily: fonts.extrabold, fontSize: 13 },
  back: { alignItems: "center", paddingVertical: 14 },
  backText: { color: colors.crimson, fontFamily: fonts.bold, fontSize: 12 },
});
