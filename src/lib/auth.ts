// ⚠️ MOCK: o app ainda não está ligado a um backend.
// Troque o corpo destas funções por chamadas à sua API (POST de login/cadastro que devolva
// um JWT) e guarde o token com expo-secure-store. Para mostrar erro na tela, lance um Error
// com a mensagem que o usuário deve ler. Mensagens usadas na versão web:
//   cadastro com e-mail repetido: "Este e-mail já possui uma conta. Tente entrar."
//   login inválido:               "E-mail ou senha incorretos."

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function login(_email: string, _password: string): Promise<void> {
  await wait(600);
}

export async function register(_data: {
  name: string;
  email: string;
  password: string;
  bloodType: string;
}): Promise<void> {
  await wait(600);
}
