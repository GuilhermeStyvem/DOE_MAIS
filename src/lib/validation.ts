import { isBloodType } from "./blood";

// Regras e mensagens idênticas às do actions.ts da versão web.
export function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function validateLogin(email: string, password: string): string | null {
  if (!validEmail(email) || !password) return "Preencha e-mail e senha.";
  return null;
}

export function validateRegister(input: {
  name: string;
  email: string;
  password: string;
  bloodType: string;
}): string | null {
  if (input.name.length < 2 || input.name.length > 80) return "Informe seu nome completo.";
  if (!validEmail(input.email)) return "Informe um e-mail válido.";
  if (input.password.length < 8) return "A senha precisa ter pelo menos 8 caracteres.";
  if (!isBloodType(input.bloodType)) return "Selecione seu tipo sanguíneo.";
  return null;
}
