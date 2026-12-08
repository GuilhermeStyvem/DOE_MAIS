import * as Crypto from "expo-crypto";
import { LOCAL_KEYS, readLocal, writeLocal } from "./local-storage";
import type { SessionUser } from "./session";

export interface AuthResult {
  accessToken: string;
  user: SessionUser;
}

interface LocalAccount {
  user: SessionUser;
  salt: string;
  passwordHash: string;
}

async function hashPassword(password: string, salt: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

export async function login(email: string, password: string): Promise<AuthResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = await readLocal<LocalAccount[]>(LOCAL_KEYS.accounts, []);
  const account = accounts.find((item) => item.user.email === normalizedEmail);
  if (!account || (await hashPassword(password, account.salt)) !== account.passwordHash) {
    throw new Error("E-mail ou senha incorretos.");
  }
  return { accessToken: Crypto.randomUUID(), user: account.user };
}

export async function register(data: {
  name: string;
  email: string;
  password: string;
  bloodType: string;
  profilePhoto?: string;
}): Promise<AuthResult> {
  const email = data.email.trim().toLowerCase();
  const accounts = await readLocal<LocalAccount[]>(LOCAL_KEYS.accounts, []);
  if (accounts.some((item) => item.user.email === email)) {
    throw new Error("Já existe uma conta local com esse e-mail. Entre com sua senha.");
  }

  const salt = Crypto.randomUUID();
  const user: SessionUser = {
    name: data.name.trim(),
    email,
    bloodType: data.bloodType,
    ...(data.profilePhoto ? { profilePhotoUrl: data.profilePhoto } : {}),
  };
  accounts.push({ user, salt, passwordHash: await hashPassword(data.password, salt) });
  await writeLocal(LOCAL_KEYS.accounts, accounts);
  return { accessToken: Crypto.randomUUID(), user };
}

export async function requestPasswordReset(email: string, newPassword: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = await readLocal<LocalAccount[]>(LOCAL_KEYS.accounts, []);
  const account = accounts.find((item) => item.user.email === normalizedEmail);
  if (account) {
    account.salt = Crypto.randomUUID();
    account.passwordHash = await hashPassword(newPassword, account.salt);
    await writeLocal(LOCAL_KEYS.accounts, accounts);
  }
  return { message: "Se a conta estiver salva neste aparelho, a senha foi atualizada localmente." };
}
