/**
 * CLIENTE DE API
 * ------------------------------------------------------------------
 * Substitui o antigo `lib/storage.js` (que salvava tudo só no
 * navegador). Agora os dados vivem no SERVIDOR, compartilhados entre
 * o dono e todos os clientes. Toda requisição autenticada carrega o
 * token (JWT) salvo no localStorage do navegador — só o TOKEN fica
 * local, os dados de verdade ficam no servidor.
 */

// Em desenvolvimento, o Vite roda em outra porta que o backend;
// em produção, o próprio backend serve o site, então usamos caminho relativo.
const BASE_URL = import.meta.env.VITE_API_URL || "/api";

const TOKEN_KEY = "bb_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Algo deu errado. Tente novamente.");
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body }),
  put: (path, body) => request(path, { method: "PUT", body }),
  del: (path) => request(path, { method: "DELETE" }),
};
