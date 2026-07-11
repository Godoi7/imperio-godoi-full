import { useState } from "react";
import { FileText, Store, CheckCircle2 } from "lucide-react";
import Modal from "../../components/ui/Modal";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import PixPayment from "../../components/PixPayment";
import { brl } from "../../lib/helpers";

// Contrato de adesão ao Clube de Fidelidade, em 2 passos:
//  1) o cliente lê os termos, aceita e assina com o nome
//  2) paga a primeira mensalidade via Pix (QR Code ou copia e cola)
// Os meses seguintes continuam sendo pagos presencialmente — o Pix
// aqui é só para garantir a primeira cobrança na hora da adesão.
export default function ContractModal({ plan, onClose, onConfirm }) {
  const [step, setStep] = useState("contract");
  const [accepted, setAccepted] = useState(false);
  const [signatureName, setSignatureName] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await onConfirm({ contractAccepted: accepted, signatureName });
      setStep("payment");
    } catch {
      // O erro já foi mostrado via notify() pelo componente pai;
      // aqui só evitamos que a tela quebre.
    } finally {
      setSending(false);
    }
  };

  if (step === "payment") {
    return (
      <Modal title="Pagamento da primeira mensalidade" onClose={onClose}>
        <div className="flex items-center gap-2 text-sm mb-3" style={{ color: "var(--green)" }}>
          <CheckCircle2 size={16} /> Contrato assinado com sucesso!
        </div>
        <PixPayment amount={plan.price} label={`clube-${plan.name}`} />
        <Button className="mt-3 w-full justify-center" variant="ghost" onClick={onClose}>Fechar</Button>
      </Modal>
    );
  }

  return (
    <Modal title="Contrato de Assinatura" onClose={onClose}>
      <div className="ticket p-3 mb-3 flex items-center justify-between">
        <div>
          <div className="text-sm font-medium">{plan.name}</div>
          <div className="text-xs" style={{ color: "var(--text-dim)" }}>{plan.description}</div>
        </div>
        <div className="bb-display text-xl" style={{ color: "var(--gold)" }}>{brl(plan.price)}<span className="text-xs">/mês</span></div>
      </div>

      <div
        className="flex items-start gap-2 text-xs px-3 py-2.5 rounded-md mb-3 max-h-40 overflow-y-auto bb-scroll"
        style={{ background: "var(--surface-2)", color: "var(--text-dim)" }}
      >
        <FileText size={14} className="mt-0.5 shrink-0" color="var(--gold)" />
        <div>
          Ao assinar o <b>{plan.name}</b>, o cliente concorda com a regra de uso: <b>{plan.highlight}</b>.
          A primeira mensalidade é paga agora via Pix, para confirmar a adesão. Os meses seguintes são
          pagos <b>diretamente na barbearia</b> (dinheiro, débito ou crédito na maquininha). O
          cancelamento pode ser feito em qualquer momento, sem multa, pela própria conta do cliente.
        </div>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-3">
        <label className="flex items-start gap-2 text-sm cursor-pointer">
          <input type="checkbox" required checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-1" />
          <span style={{ color: "var(--text-dim)" }}>Li e aceito os termos do contrato de assinatura acima.</span>
        </label>

        <Field label="Assinatura (digite seu nome completo)">
          <Input required value={signatureName} onChange={(e) => setSignatureName(e.target.value)} placeholder="Seu nome completo" />
        </Field>

        <div className="flex items-start gap-2 text-xs px-3 py-2.5 rounded-md" style={{ background: "var(--surface-2)", color: "var(--text-dim)" }}>
          <Store size={14} className="mt-0.5 shrink-0" color="var(--gold)" />
          A partir do 2º mês, o pagamento é feito presencialmente, direto com o barbeiro.
        </div>

        <Button className="mt-1" type="submit" disabled={!accepted || sending}>
          {sending ? "Confirmando…" : `Assinar e pagar 1ª mensalidade — ${brl(plan.price)}`}
        </Button>
      </form>
    </Modal>
  );
}
