import { useState } from "react";
import { Menu } from "lucide-react";
import { useOwnerData } from "../../hooks/useOwnerData";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "../../components/Sidebar";
import Toast from "../../components/ui/Toast";

import Dashboard from "./Dashboard";
import Services from "./Services";
import Barbers from "./Barbers";
import Clients from "./Clients";
import Agenda from "./Agenda";
import Financial from "./Financial";
import SubscriptionClub from "./SubscriptionClub";
import Vitrine from "./Vitrine";
import Administrators from "./Administrators";

/**
 * ÁREA DO ADMINISTRADOR
 * ------------------------------------------------------------------
 * Acesso total: painel, agenda, serviços, clientes, financeiro,
 * clube de assinatura, vitrine e gestão de outros administradores.
 * Só é alcançada depois do login de administrador (ver ProtectedRoute
 * em App.jsx). Em telas pequenas, o menu vira uma gaveta acionada
 * pelo botão de "hambúrguer" no topo.
 */
export default function OwnerApp() {
  const [page, setPage] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const data = useOwnerData();
  const { logout } = useAuth();

  if (data.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bb-body" style={{ background: "var(--bg)", color: "var(--text-dim)" }}>
        Carregando barbearia…
      </div>
    );
  }

  return (
    <div className="bb-body flex h-screen" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <Sidebar page={page} setPage={setPage} onLogout={logout} open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <div className="md:hidden flex items-center gap-3 px-4 py-3" style={{ borderBottom: "1px solid var(--border)" }}>
          <button onClick={() => setMenuOpen(true)} style={{ color: "var(--gold)" }}>
            <Menu size={22} />
          </button>
          <span className="bb-brand text-sm" style={{ color: "var(--gold)" }}>Império do Corte Godoi</span>
        </div>

        <div className="flex-1 overflow-y-auto bb-scroll p-4 sm:p-6">
          {page === "dashboard" && <Dashboard {...data} setPage={setPage} />}
          {page === "agenda" && <Agenda {...data} setPage={setPage} />}
          {page === "services" && <Services {...data} />}
          {page === "barbers" && <Barbers {...data} />}
          {page === "clients" && <Clients {...data} />}
          {page === "financial" && <Financial {...data} />}
          {page === "clube" && <SubscriptionClub {...data} />}
          {page === "vitrine" && <Vitrine {...data} />}
          {page === "admins" && <Administrators {...data} />}
        </div>
      </div>

      <Toast toast={data.toast} />
    </div>
  );
}
