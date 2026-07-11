import { useState } from "react";
import { Crown, ShieldCheck, Trash2, CheckCircle2, AlertTriangle, Gift, Copy, Check } from "lucide-react";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import ContractModal from "./ContractModal";
import { brl, fmtDatePt, timeSince, paymentStatus } from "../../lib/helpers";

// Área do Cliente: ver os planos do Clube de Fidelidade, assinar
// (com contrato) e acompanhar/cancelar a própria assinatura. O
// pagamento é feito presencialmente na barbearia — aqui o cliente só
// vê há quanto tempo é assinante e se está em dia.
export default function ClientClub({ plans, mySubscriptions, subscribeToPlan, cancelSubscription, referralInfo, notify }) {
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [copied, setCopied] = useState(false);
  const activeSub = mySubscriptions[0];
  const activePlan = activeSub && plans.find((p) => p.id === activeSub.planId);
  const status = activeSub && paymentStatus(activeSub);

  const handleConfirm = async ({ contractAccepted, signatureName }) => {
    try {
      await subscribeToPlan({ planId: checkoutPlan.id, contractAccepted, signatureName });
      notify("Assinatura confirmada!");
      // Não fecha o modal aqui — o ContractModal mostra o Pix da
      // primeira mensalidade em seguida, e o próprio cliente fecha.
    } catch (err) {
      notify(err.message);
      throw err;
    }
  };

  const copyReferralLink = () => {
    const link = `${window.location.origin}/cliente/cadastro?ref=${referralInfo?.code || ""}`;
    navigator.clipboard?.writeText(link);
    setCopied(true);
    notify("Link de indicação copiado");
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fade-up">
      <PageHeader eyebrow="Fidelidade" title="Clube de Assinatura" />

      {activeSub && activePlan && (
        <div className="ticket p-4 mb-6 flex items-center justify-between" style={{ borderColor: status === "em_dia" ? "var(--green)" : "var(--rust)" }}>
          <div>
            <div className="text-sm font-medium flex items-center gap-2">
              <Crown size={14} color="var(--gold)" /> Você é assinante do {activePlan.name}
            </div>
            <div className="text-xs mt-1 flex flex-wrap gap-2 items-center" style={{ color: "var(--text-dim)" }}>
              <span>assinante {timeSince(activeSub.startDate)} (desde {fmtDatePt(activeSub.startDate)})</span>
              {status === "em_dia" ? (
                <Badge color="var(--green)"><CheckCircle2 size={11} className="inline -mt-0.5 mr-0.5" />Pagamento em dia</Badge>
              ) : (
                <Badge color="var(--rust)"><AlertTriangle size={11} className="inline -mt-0.5 mr-0.5" />Pagamento pendente — pague na barbearia</Badge>
              )}
            </div>
            <div className="text-xs mt-1" style={{ color: "var(--text-faint)" }}>
              {activeSub.lastPaymentDate
                ? `Último pagamento registrado: ${fmtDatePt(activeSub.lastPaymentDate)}`
                : "Nenhum pagamento registrado ainda — pague direto com o barbeiro"}
            </div>
          </div>
          <button
            onClick={async () => { await cancelSubscription(activeSub.id); notify("Assinatura cancelada"); }}
            className="p-2 rounded hover:opacity-70" style={{ color: "var(--rust)" }}
          >
            <Trash2 size={16} />
          </button>
        </div>
      )}

      {plans.length === 0 ? (
        <EmptyState text="Nenhum plano disponível no momento." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {plans.map((p) => (
            <div key={p.id} className="ticket p-5 flex flex-col gap-2" style={{ borderColor: "var(--gold)" }}>
              <div className="flex items-center gap-2">
                <Crown size={16} color="var(--gold)" />
                <div className="bb-display text-2xl">{p.name}</div>
              </div>
              <div className="text-sm" style={{ color: "var(--text-dim)" }}>{p.description}</div>
              <div className="flex items-baseline gap-1">
                <span className="bb-display text-3xl" style={{ color: "var(--gold)" }}>{brl(p.price)}</span>
                <span className="text-xs" style={{ color: "var(--text-faint)" }}>/ mês</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md" style={{ background: "var(--surface-2)", color: "var(--gold)" }}>
                <ShieldCheck size={13} /> {p.highlight}
              </div>
              <Button
                className="mt-2 w-full justify-center"
                disabled={!!activeSub}
                onClick={() => setCheckoutPlan(p)}
              >
                {activeSub ? "Você já é assinante" : "Assinar Agora"}
              </Button>
            </div>
          ))}
        </div>
      )}

      {checkoutPlan && (
        <ContractModal plan={checkoutPlan} onClose={() => setCheckoutPlan(null)} onConfirm={handleConfirm} />
      )}

      <div className="ticket p-4 mt-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Gift size={20} color="var(--gold)" />
          <div>
            <div className="text-sm font-medium">Indique amigos</div>
            <div className="text-xs" style={{ color: "var(--text-dim)" }}>
              Seu código: <b style={{ color: "var(--gold)" }}>{referralInfo?.code}</b>
              {referralInfo?.count > 0 && ` · ${referralInfo.count} indicado${referralInfo.count > 1 ? "s" : ""} até agora`}
            </div>
          </div>
        </div>
        <Button variant="ghost" onClick={copyReferralLink}>
          {copied ? <Check size={14} /> : <Copy size={14} />} Copiar link
        </Button>
      </div>
    </div>
  );
}
