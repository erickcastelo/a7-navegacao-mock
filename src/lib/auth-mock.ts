// Simple client-side mock auth for demo purposes.
// Real auth will be wired later via Lovable Cloud.

const KEY = "siah_painel_auth";

export interface MockUser {
  login: string;
  nome: string;
  perfil: string;
}

export function signIn(login: string, senha: string): MockUser | null {
  // Demo: accept any non-empty credentials.
  if (!login || !senha) return null;
  const user: MockUser = {
    login,
    nome: login.charAt(0).toUpperCase() + login.slice(1),
    perfil: "Gerente",
  };
  if (typeof window !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(user));
  }
  return user;
}

export function signOut() {
  if (typeof window !== "undefined") localStorage.removeItem(KEY);
}

export function getUser(): MockUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as MockUser) : null;
  } catch {
    return null;
  }
}
