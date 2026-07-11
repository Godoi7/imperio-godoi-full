import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/auth/Home";
import AdminLogin from "./pages/auth/AdminLogin";
import ClientLogin from "./pages/auth/ClientLogin";
import ClientRegister from "./pages/auth/ClientRegister";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import CompletePhone from "./pages/auth/CompletePhone";

import OwnerApp from "./pages/owner/OwnerApp";
import ClientApp from "./pages/client/ClientApp";

/**
 * ROTAS DO SISTEMA
 * ------------------------------------------------------------------
 *   /                      → vitrine pública + entrar/criar conta (cliente)
 *   /admin/entrar          → login do administrador (link discreto no rodapé da Home)
 *   /admin/*               → painel completo (protegido, só role="admin")
 *   /cliente/entrar        → login do cliente (com Google)
 *   /cliente/cadastro      → criar conta de cliente (com Google)
 *   /cliente/telefone      → completar telefone (obrigatório após Google)
 *   /cliente/*             → agendar + clube + vitrine (protegido, só role="client", com telefone)
 *   /esqueci-senha         → pedir link de redefinição (admin ou cliente)
 *   /redefinir-senha       → definir nova senha (link recebido por e-mail)
 */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/admin/entrar" element={<AdminLogin />} />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute role="admin" redirectTo="/admin/entrar">
                <OwnerApp />
              </ProtectedRoute>
            }
          />

          <Route path="/cliente/entrar" element={<ClientLogin />} />
          <Route path="/cliente/cadastro" element={<ClientRegister />} />
          <Route path="/cliente/telefone" element={<CompletePhone />} />
          <Route
            path="/cliente/*"
            element={
              <ProtectedRoute role="client" redirectTo="/cliente/entrar">
                <ClientApp />
              </ProtectedRoute>
            }
          />

          <Route path="/esqueci-senha" element={<ForgotPassword />} />
          <Route path="/redefinir-senha" element={<ResetPassword />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
