const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = "ApiError";
  }
}

export function isApiConfigured() {
  return Boolean(API_BASE_URL);
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError("O servidor do Doe+ ainda não está configurado.");
  }

  const { token, headers, ...requestOptions } = options;
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestOptions,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
  } catch {
    throw new ApiError("Não foi possível conectar ao servidor. Verifique sua internet.");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const message = typeof body?.message === "string" ? body.message : "Não foi possível concluir a solicitação.";
    throw new ApiError(message, response.status);
  }
  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(() => null);
  return body as T;
}
