import { Link, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Brand from "./Brand";
import { colors, fonts } from "../constants/theme";
import { login, register } from "../lib/auth";
import { BLOOD_TYPES } from "../lib/blood";
import { setSession } from "../lib/session";
import { validateLogin, validateRegister } from "../lib/validation";

type Props = { mode: "login" | "register" };

// Versão mobile do AuthPage (no web, o painel .auth-story só aparece em telas largas).
export default function AuthForm({ mode }: Props) {
  const router = useRouter();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bloodType, setBloodType] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  async function submit() {
    if (loading) return;
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    const problem = isRegister
      ? validateRegister({ name: cleanName, email: cleanEmail, password, bloodType })
      : validateLogin(cleanEmail, password);
    if (problem) {
      setError(problem);
      return;
    }

    setError(null);
    setLoading(true);
    try {
      if (isRegister) {
        await register({ name: cleanName, email: cleanEmail, password, bloodType });
        setSession({ name: cleanName, email: cleanEmail, bloodType });
      } else {
        await login(cleanEmail, password);
        setSession({ email: cleanEmail });
      }
      router.replace("/app"); // mesmo destino do redirect('/app') da versão web
    } catch (e) {
      setError(
        e instanceof Error && e.message
          ? e.message
          : isRegister
            ? "Não foi possível criar sua conta. Tente novamente."
            : "E-mail ou senha incorretos.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.shell} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerStyle={styles.screen}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Brand />
        <View style={styles.spacer} />

        <View style={styles.intro}>
          <Text style={styles.h1}>{isRegister ? "Comece a salvar vidas." : "Que bom te ver de novo."}</Text>
          <Text style={styles.introText}>
            {isRegister
              ? "Crie sua conta e descubra onde o seu tipo sanguíneo faz mais falta."
              : "Entre para ver onde sua doação faz falta."}
          </Text>
        </View>

        <View style={styles.form}>
          {isRegister && (
            <Field label="Nome completo">
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                maxLength={80}
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                placeholderTextColor={colors.faintest}
              />
            </Field>
          )}

          <Field label="E-mail">
            <TextInput
              ref={emailRef}
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
          </Field>

          <Field label="Senha">
            <TextInput
              ref={passwordRef}
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete={isRegister ? "new-password" : "current-password"}
              textContentType={isRegister ? "newPassword" : "password"}
              returnKeyType={isRegister ? "done" : "go"}
              onSubmitEditing={isRegister ? undefined : submit}
            />
          </Field>

          {isRegister && (
            <Field label="Tipo sanguíneo">
              <View style={styles.grid}>
                {BLOOD_TYPES.map((type) => {
                  const selected = bloodType === type;
                  return (
                    <Pressable
                      key={type}
                      onPress={() => setBloodType(type)}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      style={[styles.chip, selected && styles.chipSelected]}
                    >
                      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{type}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Field>
          )}

          {!isRegister && (
            <Link href="/esqueci-senha" asChild>
              <Pressable style={styles.forgot} accessibilityRole="link">
                <Text style={styles.forgotText}>Esqueci minha senha</Text>
              </Pressable>
            </Link>
          )}

          {error && (
            <Text style={styles.error} accessibilityLiveRegion="polite">
              {error}
            </Text>
          )}

          <Pressable
            style={[styles.submit, loading && styles.submitDisabled]}
            onPress={submit}
            disabled={loading}
            accessibilityRole="button"
          >
            <Text style={styles.submitText}>{loading ? "Aguarde…" : isRegister ? "Criar conta" : "Entrar"}</Text>
            <Text style={styles.submitText}>→</Text>
          </Pressable>
        </View>

        <View style={styles.switchRow}>
          <Text style={styles.switchText}>{isRegister ? "Já tem conta?" : "Ainda não tem conta?"}</Text>
          <Link href={isRegister ? "/login" : "/cadastro"} style={styles.switchLink}>
            {isRegister ? "Entrar" : "Cadastre-se"}
          </Link>
        </View>

        <Text style={styles.terms}>
          Ao continuar, você concorda com os{" "}
          <Link href="/termos" style={styles.termsLink}>
            Termos de uso
          </Link>{" "}
          e a{" "}
          <Link href="/privacidade" style={styles.termsLink}>
            Política de privacidade
          </Link>
          .
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: colors.bg },
  screen: {
    flexGrow: 1,
    paddingTop: Platform.OS === "ios" ? 64 : 40,
    paddingHorizontal: 25,
    paddingBottom: 25,
  },
  spacer: { flexGrow: 1, minHeight: 56 },
  intro: {},
  h1: { maxWidth: 390, color: colors.ink, fontFamily: fonts.serif, fontSize: 39, lineHeight: 40, letterSpacing: -1 },
  introText: { marginTop: 12, marginBottom: 26, color: "#7E6D69", fontFamily: fonts.regular, fontSize: 13, lineHeight: 21 },

  form: { gap: 14 },
  label: { color: colors.label, fontFamily: fonts.extrabold, fontSize: 11 },
  input: {
    marginTop: 6,
    paddingVertical: 14,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: colors.lineInput,
    borderRadius: 13,
    backgroundColor: colors.inputBg,
    color: colors.inputInk,
    fontFamily: fonts.regular,
    fontSize: 14,
  },

  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 6 },
  chip: {
    width: "22%",
    paddingVertical: 13,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.lineInput,
    borderRadius: 13,
    backgroundColor: colors.inputBg,
  },
  chipSelected: { backgroundColor: colors.crimsonBright, borderColor: colors.crimsonBright },
  chipText: { color: colors.inputInk, fontFamily: fonts.serif, fontSize: 16 },
  chipTextSelected: { color: colors.white },

  forgot: { alignSelf: "flex-end", marginTop: -5 },
  forgotText: { color: "#9D142E", fontFamily: fonts.extrabold, fontSize: 11 },

  error: {
    padding: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.errorBg,
    color: colors.crimson,
    fontFamily: fonts.bold,
    fontSize: 12,
  },

  submit: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 5,
    paddingVertical: 15,
    paddingHorizontal: 17,
    backgroundColor: colors.crimson,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    borderBottomLeftRadius: 6,
    shadowColor: "#680E21",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.17,
    shadowRadius: 12,
    elevation: 5,
  },
  submitDisabled: { opacity: 0.68 },
  submitText: { color: colors.white, fontFamily: fonts.extrabold, fontSize: 13 },

  switchRow: { flexDirection: "row", justifyContent: "center", gap: 5, marginTop: 24 },
  switchText: { color: "#8D7D79", fontFamily: fonts.regular, fontSize: 11 },
  switchLink: { color: colors.crimsonText, fontFamily: fonts.extrabold, fontSize: 11 },

  terms: {
    maxWidth: 290,
    alignSelf: "center",
    marginTop: 35,
    color: colors.faintest,
    fontFamily: fonts.regular,
    fontSize: 10,
    lineHeight: 15,
    textAlign: "center",
  },
  termsLink: { color: colors.faintest, textDecorationLine: "underline" },
});
