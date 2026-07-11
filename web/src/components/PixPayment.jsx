import { useState, useEffect } from "react";
import { Copy, Check, QrCode } from "lucide-react";
import { api } from "../lib/api";
import { brl } from "../lib/helpers";

/**
 * PAGAMENTO VIA PIX
 * ------------------------------------------------------------------
 * Busca no servidor o QR Code + código "copia e cola" para um valor
 * específico, e mostra pronto para o cliente pagar. A confirmação de
 * que o dinheiro realmente caiu continua sendo manual, feita pelo
 * administrador (o Pix estático não avisa o sistema sozinho).
 *
 * Se o administrador ainda não configurou a chave Pix no servidor
 * (.env), mostra um aviso no lugar do QR Code.
 */
export default function PixPayment({ amount, label }) {
  const [pix, setPix] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/payments/pix?amount=${amount}&label=${encodeURIComponent(label || "pagamento")}`)
      .then(setPix)
      .catch(() => setPix(null))
      .finally(() => setLoading(false));
  }, [amount, label]);

  const copyCode = () => {
    if (!pix?.payload) return;
    navigator.clipboard?.writeText(pix.payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (loading) {
    return <div className="text-xs text-center py-4" style={{ color: "var(--text-faint)" }}>Gerando pagamento...</div>;
  }

  if (!pix || pix.configured === false) {
    return (
      <div className="ticket p-3 text-xs" style={{ color: "var(--text-dim)" }}>
        Pagamento via Pix ainda não está configurado. Combine a forma de pagamento diretamente com a barbearia.
      </div>
    );
  }

  return (
    <div className="ticket p-4 flex flex-col items-center gap-3">
      <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-dim)" }}>
        <QrCode size={13} /> Pague {brl(amount)} via Pix para confirmar
      </div>
      <img src={pix.qrImage} alt="QR Code Pix" className="w-40 h-40 rounded-md" style={{ background: "#fff", padding: 6 }} />
      <button
        onClick={copyCode}
        className="w-full flex items-center justify-center gap-2 text-xs px-3 py-2 rounded-md hover:opacity-85"
        style={{ background: "var(--gold)", color: "#1b1712" }}
      >
        {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Código copiado!" : "Copiar código Pix"}
      </button>
      <p className="text-[11px] text-center" style={{ color: "var(--text-faint)" }}>
        Depois de pagar, aguarde a confirmação da barbearia — o pagamento é conferido manualmente.
      </p>
    </div>
  );
}
