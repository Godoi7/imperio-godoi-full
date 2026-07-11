import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Só deixa passar se houver alguém logado com o papel certo
// (role="admin" ou role="client"). Caso contrário, manda para o login.
// Cliente sem telefone (ex: quem entrou via Google) é mandado para
// completar o cadastro antes de acessar o resto do sistema.
export default function ProtectedRoute({ role, redirectTo, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bb-body" style={{ background: "var(--bg)", color: "var(--text-dim)" }}>
        Carregando…
      </div>
    );
  }

  if (!user || user.role !== role) {
    return <Navigate to={redirectTo} replace />;
  }

  if (role === "client" && !user.phone) {
    return <Navigate to="/cliente/telefone" replace />;
  }

  return children;
}
