import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
import { establishSession } from "../lib/session";

WebBrowser.maybeCompleteAuthSession();

const googleWebClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const googleAndroidClientId = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
const SEM_CONFIGURACAO = "nao-configurado";

export const googleConfigurado = Boolean(googleWebClientId || googleAndroidClientId);

type PerfilGoogle = { email: string; name?: string; picture?: string };

export function useGoogleLogin(aoEntrar: () => void) {
  const [erroGoogle, setErroGoogle] = useState<string | null>(null);
  const [carregandoGoogle, setCarregandoGoogle] = useState(false);
  const [requisicao, resposta, abrirGoogle] = Google.useAuthRequest({
    webClientId: googleWebClientId ?? SEM_CONFIGURACAO,
    androidClientId: googleAndroidClientId ?? SEM_CONFIGURACAO,
    scopes: ["profile", "email"],
  });

  useEffect(() => {
    if (!resposta) return;
    if (resposta.type === "error") {
      setErroGoogle("Não foi possível entrar com o Google. Tente novamente.");
      return;
    }
    if (resposta.type !== "success") return;
    const accessToken = resposta.authentication?.accessToken;
    if (!accessToken) return;

    async function concluirLogin(token: string) {
      setCarregandoGoogle(true);
      try {
        const retorno = await fetch("https://www.googleapis.com/userinfo/v2/me", { headers: { Authorization: `Bearer ${token}` } });
        if (!retorno.ok) throw new Error("perfil indisponível");
        const perfil = (await retorno.json()) as PerfilGoogle;
        await establishSession(token, { email: perfil.email, name: perfil.name, profilePhotoUrl: perfil.picture });
        aoEntrar();
      } catch {
        setErroGoogle("Não foi possível ler seu perfil do Google. Verifique a conexão.");
      } finally {
        setCarregandoGoogle(false);
      }
    }
    void concluirLogin(accessToken);
  }, [resposta]);

  async function entrarComGoogle() {
    setErroGoogle(null);
    if (!googleConfigurado) {
      setErroGoogle("Login com Google ainda não configurado. Veja o arquivo .env.example.");
      return;
    }
    await abrirGoogle();
  }

  return { entrarComGoogle, erroGoogle, carregandoGoogle, pronto: Boolean(requisicao) };
}
