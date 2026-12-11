import { Feather } from "@expo/vector-icons";
import BackButton from "./BackButton";
import { Link, useRouter } from "expo-router";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useRef, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Image,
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
import { establishSession } from "../lib/session";
import { validateLogin, validateRegister } from "../lib/validation";

type Props = { mode: "login" | "register" };

async function preparePhoto(asset: ImagePicker.ImagePickerAsset) {
  const image = ImageManipulator.manipulate(asset.uri);
  if (asset.width > 0 && asset.height > 0) {
    const side = Math.min(asset.width, asset.height);
    image.crop({
      originX: Math.round((asset.width - side) / 2),
      originY: Math.round((asset.height - side) / 2),
      width: side,
      height: side,
    });
    image.resize({ width: 512, height: 512 });
  } else {
    image.resize({ width: 512 });
  }

  const rendered = await image.renderAsync();
  const compressed = await rendered.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.55,
    base64: true,
  });
  if (!compressed.base64) {
    throw new Error("A foto não pôde ser processada.");
  }
  return {
    uri: compressed.uri,
    data: `data:image/jpeg;base64,${compressed.base64}`,
  };
}

// Versão mobile do AuthPage (no web, o painel .auth-story só aparece em telas largas).
export default function AuthForm({ mode }: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bloodType, setBloodType] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoData, setPhotoData] = useState<string | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const photoBusy = useRef(false);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  async function applyPhotoAsset(asset: ImagePicker.ImagePickerAsset) {
    const processed = await preparePhoto(asset);
    setPhotoUri(processed.uri);
    setPhotoData(processed.data);
  }

  async function choosePhoto() {
    if (photoBusy.current) return;
    photoBusy.current = true;
    setPhotoLoading(true);
    setError(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.7,
      });
      if (result.canceled) return;
      await applyPhotoAsset(result.assets[0]);
    } catch {
      setError("Não foi possível preparar essa foto. Tente outra imagem.");
    } finally {
      photoBusy.current = false;
      setPhotoLoading(false);
    }
  }

  async function takePhoto() {
    if (photoBusy.current) return;
    photoBusy.current = true;
    setPhotoLoading(true);
    setError(null);
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setError("Permita o acesso à câmera para tirar uma foto.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.7,
      });
      if (result.canceled) return;
      await applyPhotoAsset(result.assets[0]);
    } catch {
      setError("Não foi possível preparar a foto. Você ainda pode escolher uma imagem da galeria.");
    } finally {
      photoBusy.current = false;
      setPhotoLoading(false);
    }
  }

  useEffect(() => {
    let mounted = true;
    void ImagePicker.getPendingResultAsync()
      .then(async (pending) => {
        if (!mounted || !pending) return;
        if ("code" in pending) {
          setError(pending.message || "A captura da foto não foi concluída.");
          return;
        }
        if (pending.canceled || !pending.assets?.[0]) return;

        photoBusy.current = true;
        setPhotoLoading(true);
        try {
          await applyPhotoAsset(pending.assets[0]);
        } catch {
          if (mounted) setError("Não foi possível preparar a foto recuperada. Tente novamente.");
        } finally {
          photoBusy.current = false;
          if (mounted) setPhotoLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setError("Não foi possível recuperar a foto. Tente tirá-la novamente.");
      });

    return () => {
      mounted = false;
    };
  }, []);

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
        const result = await register({
          name: cleanName,
          email: cleanEmail,
          password,
          bloodType,
          ...(photoData ? { profilePhoto: photoData } : {}),
        });
        await establishSession(result.accessToken, result.user);
      } else {
        const result = await login(cleanEmail, password);
        await establishSession(result.accessToken, result.user);
      }
      router.replace("/app");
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
        contentContainerStyle={[styles.screen, { paddingBottom: Math.max(insets.bottom, 12) + 25 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {isRegister ? <BackButton /> : null}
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
            <>
              <View style={styles.photoSection}>
                <Pressable
                  style={styles.photoButton}
                  onPress={() => void choosePhoto()}
                  disabled={photoLoading}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: photoLoading }}
                  accessibilityLabel={photoUri ? "Alterar foto do perfil" : "Adicionar foto do perfil"}
                >
                  {photoUri ? (
                    <Image source={{ uri: photoUri }} style={styles.photoImage} />
                  ) : (
                    <Feather name="user" size={28} color={colors.crimson} />
                  )}
                  <View style={styles.photoCamera}>
                    <Feather name="camera" size={13} color={colors.white} />
                  </View>
                </Pressable>
                <Text style={styles.photoHint}>
                  {photoLoading ? "Preparando foto…" : photoUri ? "Foto selecionada" : "Adicionar foto (opcional)"}
                </Text>
                <View style={styles.photoActions}>
                  <Pressable
                    onPress={() => void choosePhoto()}
                    style={[styles.photoAction, photoLoading && styles.photoActionDisabled]}
                    disabled={photoLoading}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: photoLoading }}
                  >
                    <Feather name="image" size={14} color={colors.crimson} />
                    <Text style={styles.photoActionText}>Galeria</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => void takePhoto()}
                    style={[styles.photoAction, photoLoading && styles.photoActionDisabled]}
                    disabled={photoLoading}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: photoLoading }}
                  >
                    <Feather name="camera" size={14} color={colors.crimson} />
                    <Text style={styles.photoActionText}>Tirar foto</Text>
                  </Pressable>
                </View>
                {photoUri && (
                  <Pressable
                    onPress={() => { setPhotoUri(null); setPhotoData(null); }}
                    accessibilityRole="button"
                    accessibilityLabel="Remover foto selecionada"
                    hitSlop={8}
                  >
                    <Text style={styles.photoRemove}>Remover</Text>
                  </Pressable>
                )}
              </View>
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
            </>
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
  photoSection: { alignItems: "center", gap: 7, marginBottom: 2 },
  photoButton: {
    width: 82,
    height: 82,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 41,
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.lineInput,
  },
  photoImage: { width: 80, height: 80, borderRadius: 40 },
  photoCamera: {
    position: "absolute",
    right: -1,
    bottom: -1,
    width: 27,
    height: 27,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.crimson,
    borderWidth: 2,
    borderColor: colors.bg,
  },
  photoHint: { color: colors.label, fontFamily: fonts.bold, fontSize: 12 },
  photoActions: { flexDirection: "row", gap: 10, marginTop: 2 },
  photoActionDisabled: { opacity: 0.55 },
  photoAction: { minHeight: 36, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingHorizontal: 12, borderRadius: 12, backgroundColor: colors.inputBg, borderWidth: 1, borderColor: colors.lineInput },
  photoActionText: { color: colors.crimson, fontFamily: fonts.bold, fontSize: 11 },
  photoRemove: { color: colors.crimson, fontFamily: fonts.bold, fontSize: 11 },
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
