import { useState } from "react";
import { CalendarDays, Crown, LogOut, Image } from "lucide-react";
import { useClientData } from "../../hooks/useClientData";
import { useAuth } from "../../context/AuthContext";
import Toast from "../../components/ui/Toast";
import { LOGO_SRC } from "../../assets/logo";
import ClientBooking from "./ClientBooking";
import ClientClub from "./ClientClub";
import ClientVitrine from "./ClientVitrine";

const TABS = [
  { id: "agendar", label: "Agendar", icon: CalendarDays },
  { id: "clube", label: "Clube de Assinatura", icon: Crown },
  { id: "vitrine", label: "Vitrine", icon: Image },
];

/**
 * ÁREA DO CLIENTE
 * ------------------------------------------------------------------
 * Acesso restrito: o cliente só pode agendar horários e assinar o
 * Clube de Fidelidade (com contrato). Nunca vê dados de outros
 * clientes, financeiro ou configurações do salão.
 */
export default function ClientApp() {
  const [tab, setTab] = useState("agendar");
  const data = useClientData();
  const { user, logout } = useAuth();

  if (data.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bb-body" style={{ background: "var(--bg)", color: "var(--text-dim)" }}>
        Carregando…
      </div>
    );
  }

  return (
    <div className="min-h-screen bb-body" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <header className="flex items-center justify-between px-4 sm:px-6 py-4 gap-2" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="flex items-center gap-2 min-w-0">
          <img src={LOGO_SRC} alt="Império do Corte Godoi" className="w-8 h-8 object-contain shrink-0" />
          <span className="bb-brand text-xs sm:text-sm truncate" style={{ color: "var(--gold)" }}>Império do Corte Godoi</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <span className="hidden sm:inline text-xs" style={{ color: "var(--text-dim)" }}>Olá, {user?.name}</span>
          <button onClick={logout} className="flex items-center gap-1.5 text-xs hover:opacity-80" style={{ color: "var(--rust)" }}>
            <LogOut size={13} /> Sair
          </button>
        </div>
      </header>

      <nav className="flex flex-wrap gap-2 px-4 sm:px-6 pt-4">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm transition-colors"
              style={{
                background: active ? "var(--gold)" : "var(--surface)",
                color: active ? "#1b1712" : "var(--text-dim)",
                border: "1px solid var(--border)",
              }}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </nav>

      <div className="p-4 sm:p-6">
        {tab === "agendar" && <ClientBooking {...data} />}
        {tab === "clube" && <ClientClub {...data} />}
        {tab === "vitrine" && <ClientVitrine {...data} />}
      </div>

      <Toast toast={data.toast} />
    </div>
  );
}
