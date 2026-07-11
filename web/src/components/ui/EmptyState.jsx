// Mensagem exibida quando uma lista está vazia (nenhum agendamento, cliente etc.)
export default function EmptyState({ text }) {
  return (
    <div className="ticket p-8 text-center text-sm" style={{ color: "var(--text-dim)" }}>
      {text}
    </div>
  );
}
