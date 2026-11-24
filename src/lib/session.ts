// Sessão em memória (provisória): guarda quem entrou até o app ser fechado.
// Quando o backend existir, troque por token + dados do usuário vindos da API
// (e persista com expo-secure-store).
export type SessionUser = { name?: string; email: string; bloodType?: string };

let current: SessionUser | null = null;

export function setSession(user: SessionUser) {
  current = user;
}

export function getSession() {
  return current;
}

export function clearSession() {
  current = null;
}

/** Primeiro nome para saudação; sem nome, usa o começo do e-mail. */
export function firstName(user: SessionUser | null) {
  const raw = user?.name?.trim().split(/\s+/)[0] || user?.email.split("@")[0].split(/[._\-+0-9]/)[0] || "";
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : "doador";
}
