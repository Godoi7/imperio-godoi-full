import { X } from "lucide-react";

// Janela flutuante usada em todos os formulários (novo cliente, novo
// serviço, novo agendamento, nova despesa...)
export default function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4" style={{ background: "#0a0908cc" }}>
      <div
        className="fade-up w-full max-w-md rounded-xl p-5 bb-scroll overflow-y-auto max-h-[88vh]"
        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="bb-display text-2xl" style={{ color: "var(--gold)" }}>
            {title}
          </h3>
          <button onClick={onClose} className="p-1 rounded hover:opacity-70" style={{ color: "var(--text-dim)" }}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
