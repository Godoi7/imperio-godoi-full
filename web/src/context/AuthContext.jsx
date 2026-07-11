import { createContext, useContext, useEffect, useState } from "react";
import { api, tokenStore } from "../lib/api";

const AuthContext = createContext(null);

/**
 * CONTEXTO DE AUTENTICAÇÃO
 * ------------------------------------------------------------------
 * Guarda quem está logado (`user`) e o papel dela (`user.role`:
 * "admin" ou "client"). Ao abrir o site, tenta restaurar a sessão
 * usando o token salvo no navegador (GET /api/auth/me).
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = tokenStore.get();
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => setUser(res.user))
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  const loginAdmin = async (email, password) => {
    const res = await api.post("/auth/admin/login", { email, password });
    tokenStore.set(res.token);
    setUser(res.user);
  };

  const loginClient = async (email, password) => {
    const res = await api.post("/auth/client/login", { email, password });
    tokenStore.set(res.token);
    setUser(res.user);
  };

  const registerClient = async (data) => {
    const res = await api.post("/auth/client/register", data);
    tokenStore.set(res.token);
    setUser(res.user);
  };

  // Login/cadastro de cliente via Google. "credential" é o token que
  // o botão do Google devolve depois que a pessoa confirma a conta.
  const loginClientWithGoogle = async (credential) => {
    const res = await api.post("/auth/client/google", { credential });
    tokenStore.set(res.token);
    setUser(res.user);
  };

  const forgotPassword = async (email) => {
    return api.post("/auth/forgot-password", { email });
  };

  const resetPassword = async ({ email, token, newPassword }) => {
    return api.post("/auth/reset-password", { email, token, newPassword });
  };

  // Completa o telefone do cliente (obrigatório após cadastro com
  // Google, que não devolve telefone nenhum)
  const updatePhone = async (phone) => {
    const res = await api.put("/auth/me/phone", { phone });
    setUser(res.user);
  };

  const logout = () => {
    tokenStore.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user, loading,
        loginAdmin, loginClient, registerClient, loginClientWithGoogle,
        forgotPassword, resetPassword, updatePhone, logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
