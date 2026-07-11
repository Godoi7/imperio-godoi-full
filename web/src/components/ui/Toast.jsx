import { Check } from "lucide-react";

// Aviso pequeno que aparece no canto da tela (ex: "Cliente cadastrado")
export default function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className="fixed bottom-6 right-6 z-50 fade-up bb-body">
      <div
        className="flex items-center gap-2 px-4 py-3 rounded-lg shadow-xl"
        style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text)" }}
      >
        <Check size={16} color="var(--green)" />
        <span className="text-sm">{toast}</span>
      </div>
    </div>
  );
}
