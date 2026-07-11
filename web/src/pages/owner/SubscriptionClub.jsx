import { useState } from "react";
import { Plus, Pencil, Trash2, Crown, ShieldCheck, MessageCircle, CircleDollarSign, CheckCircle2, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Field from "../../components/ui/Field";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import { uid, brl, fmtDatePt, waLink, timeSince, paymentStatus } from "../../lib/helpers";

// Clube de Assinatura (visão do Dono): criar/editar/excluir planos de
// fidelidade, acompanhar quem está assinante, há quanto tempo, e
// registrar quando o pagamento do mês foi recebido (o pagamento é
// feito presencialmente na barbearia — o dono é quem confirma aqui).
export default function SubscriptionClub({ plans, subscribers, persist, registerPayment, notify }) {
  const [planModal, setPlanModal] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const savePlan = (data) => {
    if (data.id) {
      persist.plans(plans.map((p) => (p.id === data.id ? data : p)));
      notify("Plano atualizado");
    } else {
      persist.plans([...plans, { ...data, id: uid() }]);
      notify("Plano criado");
    }
    setPlanModal(null);
  };

  const removePlan = (id) => {
    persist.plans(plans.filter((p) => p.id !== id));
    notify("Plano removido");
  };

  const cancelSubscription = (id) => {
    persist.subscribers(subscribers.filter((s) => s.id !== id));
    notify("Assinatura cancelada");
  };

  const handleRegisterPayment = async (id) => {
    await registerPayment(id);
    notify("Pagamento registrado");
  };

  return (
    <div className="fade-up">
      <PageHeader
        eyebrow="Fidelidade"
        title="Clube de Assinatura"
        action={
          <Button onClick={() => setPlanModal({ name: "", description: "", price: "", highlight: "" })}>
            <Plus size={15} /> Novo plano
          </Button>
        }
      />

      {plans.length === 0 ? (
        <EmptyState text="Nenhum plano cadastrado ainda." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {plans.map((p) => (
            <div key={p.id} className="ticket p-5 flex flex-col gap-2" style={{ borderColor: "var(--gold)" }}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Crown size={16} color="var(--gold)" />
                  <div className="bb-display text-2xl">{p.name}</div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setPlanModal(p)} className="p-1.5 rounded hover:opacity-70" style={{ color: "var(--text-dim)" }}><Pencil size={14} /></button>
                  <button onClick={() => removePlan(p.id)} className="p-1.5 rounded hover:opacity-70" style={{ color: "var(--rust)" }}><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="text-sm" style={{ color: "var(--text-dim)" }}>{p.description}</div>
              <div className="flex items-baseline gap-1">
                <span className="bb-display text-3xl" style={{ color: "var(--gold)" }}>{brl(p.price)}</span>
                <span className="text-xs" style={{ color: "var(--text-faint)" }}>/ mês</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md" style={{ background: "var(--surface-2)", color: "var(--gold)" }}>
                <ShieldCheck size={13} /> {p.highlight}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mb-3">
        <h3 className="bb-display text-xl" style={{ color: "var(--gold)" }}>Assinantes do Clube</h3>
      </div>
      {subscribers.length === 0 ? (
        <EmptyState text="Nenhum cliente assinante ainda." />
      ) : (
        <div className="flex flex-col gap-2">
          {subscribers.map((sub) => {
            const plan = plans.find((p) => p.id === sub.planId);
            const status = paymentStatus(sub);
            const payments = sub.payments || [];
            const isExpanded = expandedId === sub.id;
            return (
              <div key={sub.id} className="ticket px-4 py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium flex items-center gap-2">
                      {sub.name}
                      {status === "em_dia" ? (
                        <Badge color="var(--green)"><CheckCircle2 size={11} className="inline -mt-0.5 mr-0.5" />Pagamento em dia</Badge>
                      ) : (
                        <Badge color="var(--rust)"><AlertTriangle size={11} className="inline -mt-0.5 mr-0.5" />Pagamento atrasado</Badge>
                      )}
                    </div>
                    <div className="text-xs flex flex-wrap gap-3 mt-1" style={{ color: "var(--text-dim)" }}>
                      <span>{plan?.name || "Plano removido"}</span>
                      <span>assinante {timeSince(sub.startDate)} (desde {fmtDatePt(sub.startDate)})</span>
                      <span>
                        {sub.lastPaymentDate
                          ? `Último pagamento: ${fmtDatePt(sub.lastPaymentDate)}`
                          : "Nenhum pagamento registrado ainda"}
                      </span>
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : sub.id)}
                        className="flex items-center gap-0.5 hover:opacity-80"
                        style={{ color: "var(--gold)" }}
                      >
                        {payments.length} pagamento{payments.length !== 1 ? "s" : ""} no total
                        {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleRegisterPayment(sub.id)}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md hover:opacity-85"
                      style={{ background: "var(--gold)", color: "#1b1712" }}
                      title="Registrar que o pagamento deste mês foi recebido"
                    >
                      <CircleDollarSign size={13} /> Registrar pagamento
                    </button>
                    {sub.phone && (
                      <a href={waLink(sub.phone)} target="_blank" rel="noreferrer" className="p-2 rounded-full hover:opacity-80" style={{ background: "#3f8f5f22" }}>
                        <MessageCircle size={15} color="var(--green)" />
                      </a>
                    )}
                    <button onClick={() => cancelSubscription(sub.id)} className="p-2 rounded hover:opacity-70" style={{ color: "var(--rust)" }}><Trash2 size={14} /></button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-3 pt-3 flex flex-col gap-1.5" style={{ borderTop: "1px solid var(--border)" }}>
                    {payments.length === 0 ? (
                      <div className="text-xs" style={{ color: "var(--text-faint)" }}>Nenhum pagamento registrado ainda.</div>
                    ) : (
                      [...payments].reverse().map((p, i) => (
                        <div key={i} className="flex items-center justify-between text-xs" style={{ color: "var(--text-dim)" }}>
                          <span>{fmtDatePt(p.date)}</span>
                          <span style={{ color: "var(--green)" }}>{brl(p.amount)}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {planModal && (
        <Modal title={planModal.id ? "Editar plano" : "Novo plano"} onClose={() => setPlanModal(null)}>
          <form onSubmit={(e) => { e.preventDefault(); savePlan({ ...planModal, price: Number(planModal.price) }); }} className="flex flex-col gap-3">
            <Field label="Nome do plano">
              <Input required value={planModal.name} onChange={(e) => setPlanModal({ ...planModal, name: e.target.value })} placeholder="Ex: Plano Básico" />
            </Field>
            <Field label="Descrição (o que está incluso)">
              <Input required value={planModal.description} onChange={(e) => setPlanModal({ ...planModal, description: e.target.value })} placeholder="Ex: Cabelo e Barba" />
            </Field>
            <Field label="Valor mensal (R$)">
              <Input required type="number" min="0" step="0.01" value={planModal.price} onChange={(e) => setPlanModal({ ...planModal, price: e.target.value })} />
            </Field>
            <Field label="Regra de uso (aparece em destaque no card)">
              <Input required value={planModal.highlight} onChange={(e) => setPlanModal({ ...planModal, highlight: e.target.value })} placeholder="Ex: Permitido apenas 1 corte por semana" />
            </Field>
            <Button className="mt-2" type="submit">Salvar plano</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}

