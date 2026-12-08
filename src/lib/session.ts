import { LOCAL_KEYS, readLocal, removeLocal, writeLocal } from "./local-storage";
import { clearAccessToken, getAccessToken, saveAccessToken } from "./token-storage";

export type SessionUser = { name?: string; email: string; bloodType?: string; profilePhotoUrl?: string };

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

export async function establishSession(token: string, user: SessionUser) {
  await saveAccessToken(token);
  setSession(user);
  await writeLocal(LOCAL_KEYS.sessionUser, user);
}

export async function restoreSession() {
  const token = await getAccessToken();
  if (!token) return null;
  const user = await readLocal<SessionUser | null>(LOCAL_KEYS.sessionUser, null);
  if (!user) {
    await signOut();
    return null;
  }
  setSession(user);
  return user;
}

export async function signOut() {
  clearSession();
  await Promise.all([clearAccessToken(), removeLocal(LOCAL_KEYS.sessionUser)]);
}

/** Primeiro nome para saudação; sem nome, usa o começo do e-mail. */
export function firstName(user: SessionUser | null) {
  const raw = user?.name?.trim().split(/\s+/)[0] || user?.email.split("@")[0].split(/[._\-+0-9]/)[0] || "";
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : "doador";
}
