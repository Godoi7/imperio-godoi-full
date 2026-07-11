import { LogOut, X } from "lucide-react";
import { NAV } from "../data/constants";
import { LOGO_SRC } from "../assets/logo";

const NOME_MARCA = "Império do Corte Godoi";

// Barra lateral (menu de navegação). No computador fica sempre fixa à
// esquerda; no celular vira uma gaveta que abre por cima da tela
// (controlada por `open`/`onClose`, acionada por um botão de menu no
// cabeçalho — ver OwnerApp.jsx).
export default function Sidebar({ page, setPage, onLogout, open, onClose }) {
  const handleNavigate = (id) => {
    setPage(id);
    onClose?.();
  };

  return (
    <>
      {/* Fundo escurecido atrás da gaveta, só no celular, só quando aberta */}
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 md:hidden"
          style={{ background: "#0a0908cc" }}
        />
      )}

      <div
        className={`fixed md:static inset-y-0 left-0 z-40 w-64 md:w-56 shrink-0 flex flex-col py-6 px-3 transition-transform duration-200 md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ background: "var(--surface)", borderRight: "1px solid var(--border)" }}
      >
        <div className="flex items-center justify-between px-2 mb-8">
          <div className="flex items-center gap-3">
            <img src={LOGO_SRC} alt={NOME_MARCA} className="w-10 h-10 object-contain shrink-0" />
            <span className="bb-brand text-lg leading-tight" style={{ color: "var(--gold)" }}>
              {NOME_MARCA}
            </span>
          </div>
          <button onClick={onClose} className="md:hidden p-1 rounded" style={{ color: "var(--text-dim)" }}>
            <X size={18} />
          </button>
        </div>

        <nav className="flex flex-col gap-1 overflow-y-auto bb-scroll">
          {NAV.map((n) => {
            const Icon = n.icon;
            const active = page === n.id;
            return (
              <button
                key={n.id}
                onClick={() => handleNavigate(n.id)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left transition-colors"
                style={{
                  background: active ? "var(--surface-2)" : "transparent",
                  color: active ? "var(--gold)" : "var(--text-dim)",
                  borderLeft: active ? "2px solid var(--gold)" : "2px solid transparent",
                }}
              >
                <Icon size={17} />
                {n.label}
              </button>
            );
          })}
        </nav>

        <div
          className="mt-auto px-2 pt-4 text-xs flex flex-col gap-2"
          style={{ color: "var(--text-faint)", borderTop: "1px solid var(--border)" }}
        >
          Dados salvos no servidor, compartilhados em tempo real.
          <button onClick={onLogout} className="flex items-center gap-2 hover:opacity-80" style={{ color: "var(--rust)" }}>
            <LogOut size={14} /> Sair
          </button>
        </div>
      </div>
    </>
  );
}
