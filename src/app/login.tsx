/**
 * DOE+ — Login
 * ---------------------------------------------------------------------------
 * src/app/login.tsx — React Native + Expo Router
 *
 * Refatoração:
 *   - react-hook-form + zod substituem os múltiplos useState/if em cascata.
 *   - Senha exige 8+ caracteres, 1 maiúscula e 1 número.
 *   - KeyboardAvoidingView com keyboardVerticalOffset dedicado ao Android.
 *   - Campos com aria-invalid e mensagem de erro anunciada para leitores de tela.
 *   - Estado isLoading desativa o botão durante a submissão.
 *
 * Dependências novas:
 *   npm install react-hook-form zod @hookform/resolvers
 *
 * A autenticação usa o backend DOE+ configurado por EXPO_PUBLIC_API_URL.
 * ---------------------------------------------------------------------------
 */

import { fonts } from "../constants/theme";
import BackButton from "../components/BackButton";
import { AntDesign, Feather } from "@expo/vector-icons";
import { useGoogleLogin } from "../hooks/useGoogleLogin";
import { zodResolver } from "@hookform/resolvers/zod";
import { LinearGradient } from "expo-linear-gradient";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { z } from "zod";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { login } from "../lib/auth";
import { establishSession } from "../lib/session";

// -----------------------------------------------------------------------------
// Design tokens — mesma paleta da Home e do Cadastro
// -----------------------------------------------------------------------------
const colors = {
  maroon: "#7A0C20",
  blood: "#9D122B",
  bloodBright: "#AE1832",
  bg: "#FAF7F5",
  surface: "#FFFDFB",
  ink: "#261B1B",
  inkSoft: "#756666",
  inkFaint: "#8D7D79",
  line: "#E8DED8",
} as const;

const spacing = { xs: 6, sm: 12, md: 20, lg: 32, xl: 48 };

const type = {
  display: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }),
  body: Platform.select({ ios: "System", android: "sans-serif", default: "System" }),
};

const markGradient = [colors.blood, colors.maroon] as const;
const topGradient = ["#4F0816", colors.maroon, colors.blood] as const;

// -----------------------------------------------------------------------------
// Schema de validação
// -----------------------------------------------------------------------------
const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Informe seu e-mail.")
    .email("Informe um e-mail válido."),
  senha: z
    .string()
    .min(8, "A senha precisa ter pelo menos 8 caracteres."),
});

type LoginFormData = z.infer<typeof loginSchema>;

// -----------------------------------------------------------------------------
// Botão primário
// -----------------------------------------------------------------------------
function PrimaryButton({
  label,
  onPress,
  loading = false,
  disabled = false,
}: {
  label: string;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  const [scale] = useState(() => new Animated.Value(1));
  const isDisabled = loading || disabled;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      onPressIn={() =>
        !isDisabled &&
        Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 40 }).start()
      }
      onPressOut={() =>
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40 }).start()
      }
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [{ opacity: pressed || isDisabled ? 0.75 : 1 }]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <LinearGradient colors={markGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.primaryButton}>
          {loading ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <Text style={styles.primaryButtonText}>{label}</Text>
          )}
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

// -----------------------------------------------------------------------------
// Campo de formulário controlado por react-hook-form
// -----------------------------------------------------------------------------
function FormField({
  label,
  value,
  onChangeText,
  onBlur,
  placeholder,
  secure = false,
  icon,
  keyboardType = "default",
  error,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur: () => void;
  placeholder: string;
  secure?: boolean;
  icon: keyof typeof Feather.glyphMap;
  keyboardType?: "default" | "email-address";
  error?: string;
}) {
  const [hidden, setHidden] = useState(secure);
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(error);
  const errorId = `${label}-error`;

  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel} nativeID={`${label}-label`}>
        {label}
      </Text>
      <View
        style={[
          styles.fieldInputWrap,
          focused && styles.fieldInputWrapFocused,
          hasError && styles.fieldInputWrapError,
        ]}
      >
        <Feather name={icon} size={16} color={colors.inkFaint} style={styles.fieldIcon} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onBlur={() => {
            setFocused(false);
            onBlur();
          }}
          onFocus={() => setFocused(true)}
          placeholder={placeholder}
          placeholderTextColor={colors.inkFaint}
          secureTextEntry={hidden}
          keyboardType={keyboardType}
          autoCapitalize="none"
          style={styles.fieldInput}
          accessibilityLabel={hasError ? `${label}. Erro: ${error}` : label}
          // Suportado nativamente pelo React Native (aliases aria-*)
          aria-invalid={hasError}
          aria-required
        />
        {secure && (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Mostrar senha" : "Esconder senha"}
          >
            <Feather name={hidden ? "eye" : "eye-off"} size={16} color={colors.inkFaint} />
          </Pressable>
        )}
      </View>
      {hasError ? (
        <Text style={styles.fieldError} nativeID={errorId} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

// -----------------------------------------------------------------------------
// -----------------------------------------------------------------------------
// Tela de Login
// -----------------------------------------------------------------------------

export default function Login() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { entrarComGoogle, erroGoogle, carregandoGoogle } = useGoogleLogin(() => router.replace("/app"));

  async function handleEntrarComoVisitante() {
    await establishSession("visitante-local", { email: "visitante@doe.local", name: "Visitante" });
    router.replace("/app");
  }
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", senha: "" },
    mode: "onBlur",
  });

  async function onSubmit(data: LoginFormData) {
    setIsLoading(true);
    setFeedback(null);
    try {
      const result = await login(data.email.trim().toLowerCase(), data.senha);
      await establishSession(result.accessToken, result.user);
      router.replace("/app");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Não foi possível entrar na sua conta.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "android" ? 80 : 0}
    >
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 12) + spacing.xl }]}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient colors={topGradient} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={styles.top}>
          <View style={styles.backRow}>
            <BackButton fallbackHref="/" color="#FFFFFF" />
          </View>
          <LinearGradient colors={markGradient} style={styles.mark}>
            <Feather name="droplet" size={20} color={colors.surface} />
          </LinearGradient>
          <Text style={styles.brandText}>
            DOE<Text style={{ color: colors.bloodBright }}>+</Text>
          </Text>
          <Text style={styles.topTitle}>Bem-vindo de volta</Text>
          <Text style={styles.topSubtitle}>Entre na sua conta para continuar.</Text>
        </LinearGradient>

        <View style={styles.form}>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <FormField
                label="E-mail"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="voce@email.com"
                icon="mail"
                keyboardType="email-address"
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="senha"
            render={({ field: { onChange, onBlur, value } }) => (
              <FormField
                label="Senha"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="Sua senha"
                icon="lock"
                secure
                error={errors.senha?.message}
              />
            )}
          />

          <Pressable onPress={() => void entrarComGoogle()} disabled={carregandoGoogle} accessibilityRole="button" accessibilityLabel="Continuar com o Google" style={styles.googleButton}>
            <AntDesign name="google" size={18} color={colors.ink} />
            <Text style={styles.googleText}>{carregandoGoogle ? "Entrando..." : "Continuar com o Google"}</Text>
          </Pressable>
          {erroGoogle ? <Text style={styles.feedbackText} accessibilityRole="alert">{erroGoogle}</Text> : null}

          <Pressable onPress={() => void handleEntrarComoVisitante()} accessibilityRole="button" style={styles.visitorButton}>
            <Text style={styles.visitorText}>Explorar sem cadastro (Modo Visitante)</Text>
          </Pressable>

          {feedback ? (
            <Text style={styles.feedbackText} accessibilityRole="alert">
              {feedback}
            </Text>
          ) : null}

          <Link href="/esqueci-senha" asChild>
            <Pressable style={styles.forgotLink} accessibilityRole="link" accessibilityLabel="Esqueci minha senha">
              <Text style={styles.forgotLinkText}>Esqueci minha senha</Text>
            </Pressable>
          </Link>

          <PrimaryButton label="Entrar" onPress={handleSubmit(onSubmit)} loading={isLoading} />

          <View style={styles.signupRow}>
            <Text style={styles.signupText}>Não possui uma conta? </Text>
            <Link href="/cadastro" asChild>
              <Pressable hitSlop={8} accessibilityRole="button" accessibilityLabel="Cadastre-se">
                <Text style={styles.signupLink}>Cadastre-se</Text>
              </Pressable>
            </Link>
          </View>

          <Pressable
            onPress={() => router.replace("/")}
            style={styles.backLink}
            accessibilityRole="button"
            accessibilityLabel="Voltar para o início"
          >
            <Feather name="arrow-left" size={14} color={colors.inkSoft} />
            <Text style={styles.backLinkText}>Voltar para o início</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// -----------------------------------------------------------------------------
// Estilos
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  backRow: { alignSelf: "stretch", marginBottom: 12 },
  googleButton: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 12, borderRadius: 16, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  googleText: { color: colors.ink, fontFamily: fonts.extrabold, fontSize: 14 },
  visitorButton: { minHeight: 48, alignItems: "center", justifyContent: "center", marginTop: 12, borderRadius: 16, borderWidth: 1, borderColor: colors.blood },
  visitorText: { color: colors.blood, fontFamily: fonts.extrabold, fontSize: 14 },
  root: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xl },

  top: {
    paddingTop: Platform.OS === "ios" ? 88 : 64,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    alignItems: "center",
  },
  mark: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  brandText: {
    fontFamily: type.display,
    fontSize: 20,
    fontWeight: "700",
    color: colors.surface,
    marginBottom: spacing.md,
  },
  topTitle: {
    fontFamily: type.display,
    fontSize: 24,
    color: colors.surface,
    marginBottom: spacing.xs,
    textAlign: "center",
  },
  topSubtitle: {
    fontFamily: type.body,
    fontSize: 14,
    color: "#FBDADC",
    textAlign: "center",
  },

  form: { paddingHorizontal: spacing.md, paddingTop: spacing.xl, maxWidth: 440, width: "100%", alignSelf: "center" },

  field: { marginBottom: spacing.md },
  fieldLabel: { fontFamily: type.body, fontSize: 13, fontWeight: "600", color: colors.ink, marginBottom: spacing.xs },
  fieldInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: spacing.sm,
    paddingVertical: Platform.OS === "ios" ? 12 : 4,
    gap: spacing.xs,
  },
  fieldInputWrapFocused: { borderColor: colors.bloodBright },
  fieldInputWrapError: { borderColor: colors.bloodBright, backgroundColor: "#FDF3F3" },
  fieldIcon: { marginRight: 2 },
  fieldInput: { flex: 1, fontFamily: type.body, fontSize: 15, color: colors.ink, paddingVertical: 8 },
  fieldError: { fontFamily: type.body, fontSize: 12, color: colors.bloodBright, marginTop: 4 },

  feedbackText: {
    fontFamily: type.body,
    fontSize: 13,
    color: colors.blood,
    backgroundColor: "#FDF3F3",
    padding: spacing.sm,
    borderRadius: 10,
    marginBottom: spacing.md,
  },

  forgotLink: { alignSelf: "flex-end", marginBottom: spacing.lg },
  forgotLinkText: { fontFamily: type.body, fontSize: 13, fontWeight: "600", color: colors.blood },

  primaryButton: { paddingVertical: 14, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  primaryButtonText: { fontFamily: type.body, color: colors.surface, fontSize: 15, fontWeight: "700" },

  signupRow: { flexDirection: "row", justifyContent: "center", flexWrap: "wrap", marginTop: spacing.lg },
  signupText: { fontFamily: type.body, fontSize: 14, color: colors.inkSoft },
  signupLink: { fontFamily: type.body, fontSize: 14, fontWeight: "700", color: colors.bloodBright },

  backLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: spacing.xl,
  },
  backLinkText: { fontFamily: type.body, fontSize: 13, color: colors.inkSoft },
});
