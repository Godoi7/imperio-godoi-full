import { CalendarDays, DollarSign, Users, Scissors, ArrowRight, MessageCircle, AlertTriangle } from "lucide-react";
import Button from "../../components/ui/Button";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import { brl, todayISO, fmtDatePt, waLink, paymentStatus } from "../../lib/helpers";

// Painel: resumo do dia (agendamentos, receita prevista, clientes, serviços)
// + alerta de assinantes do Clube com pagamento atrasado.
export default function Dashboard({ appointments, clients, services, subscribers, serviceById, setPage }) {
  const today = todayISO();
  const todays = appointments
    .filter((a) => a.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));
  const revenueToday = todays.reduce((sum, a) => sum + (serviceById(a.serviceId)?.price || 0), 0);

  const overdue = (subscribers || []).filter((s) => paymentStatus(s) === "atrasado");

  const stats = [
    { label: "Agendamentos hoje", value: todays.length, icon: CalendarDays },
    { label: "Receita prevista hoje", value: brl(revenueToday), icon: DollarSign },
    { label: "Clientes cadastrados", value: clients.length, icon: Users },
    { label: "Serviços ativos", value: services.length, icon: Scissors },
  ];

  return (
    <div className="fade-up">
      <PageHeader eyebrow="Visão geral" title="Painel do dia" />

      {overdue.length > 0 && (
        <button
          onClick={() => setPage("clube")}
          className="w-full ticket p-4 mb-6 flex items-center justify-between hover:opacity-90 text-left"
          style={{ borderColor: "var(--rust)" }}
        >
          <div className="flex items-center gap-3">
            <AlertTriangle size={18} color="var(--rust)" />
            <div>
              <div className="text-sm font-medium" style={{ color: "var(--rust)" }}>
                {overdue.length} assinante{overdue.length > 1 ? "s" : ""} do Clube com pagamento atrasado
              </div>
              <div className="text-xs" style={{ color: "var(--text-dim)" }}>
                {overdue.map((s) => s.name).join(", ")}
              </div>
            </div>
          </div>
          <ArrowRight size={16} color="var(--rust)" />
        </button>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="ticket p-4">
            <s.icon size={16} color="var(--gold)" />
            <div className="bb-display text-3xl mt-2" style={{ color: "var(--text)" }}>{s.value}</div>
            <div className="text-xs mt-1" style={{ color: "var(--text-dim)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between mb-3">
        <h3 className="bb-display text-xl" style={{ color: "var(--gold)" }}>Fila de hoje — {fmtDatePt(today)}</h3>
        <Button variant="ghost" onClick={() => setPage("agenda")}>Ver agenda <ArrowRight size={14} /></Button>
      </div>

      {todays.length === 0 ? (
        <EmptyState text="Nenhum agendamento para hoje. Adicione um pela Agenda ou compartilhe o link de agendamento online." />
      ) : (
        <div className="flex flex-col gap-2">
          {todays.map((a) => {
            const c = clients.find((cl) => cl.id === a.clientId);
            const s = serviceById(a.serviceId);
            return (
              <div key={a.id} className="ticket flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="bb-display text-lg" style={{ color: "var(--gold)" }}>{a.time}</div>
                  <div className="ticket-dash pl-3">
                    <div className="text-sm font-medium">{c?.name || "Cliente"}</div>
                    <div className="text-xs" style={{ color: "var(--text-dim)" }}>{s?.name || "Serviço"} · {brl(s?.price)}</div>
                  </div>
                </div>
                {c?.phone && (
                  <a href={waLink(c.phone)} target="_blank" rel="noreferrer" className="p-2 rounded-full hover:opacity-80" style={{ background: "#3f8f5f22" }}>
                    <MessageCircle size={16} color="var(--green)" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
