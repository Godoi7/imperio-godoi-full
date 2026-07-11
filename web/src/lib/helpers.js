/**
 * FUNÇÕES AUXILIARES
 * Pequenas funções usadas em várias telas para evitar repetir código.
 */

// Cria um identificador único para cada registro novo (cliente, serviço...)
export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// Formata um número como dinheiro brasileiro. Ex: 55 -> "R$ 55,00"
export const brl = (n) =>
  (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Data de hoje no formato "AAAA-MM-DD", usado internamente nos dados
export const todayISO = () => new Date().toISOString().slice(0, 10);

// Converte "AAAA-MM-DD" para "DD/MM/AAAA" (formato que aparece na tela)
export const fmtDatePt = (iso) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

// Nome do mês por extenso. Ex: "Julho 2026"
export const monthLabel = (date) =>
  date
    .toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
    .replace(/^\w/, (c) => c.toUpperCase());

// Monta o link do WhatsApp a partir do telefone do cliente,
// já com o texto da mensagem pronto (se houver)
export const waLink = (phone, text = "") => {
  const digits = (phone || "").replace(/\D/g, "");
  const full = digits.startsWith("55") ? digits : `55${digits}`;
  return `https://wa.me/${full}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
};

// Nome curto do dia da semana. Ex: "seg", "ter"
export const weekdayShort = (iso) =>
  new Date(iso + "T00:00:00")
    .toLocaleDateString("pt-BR", { weekday: "short" })
    .replace(".", "");

// Quantos dias inteiros já passaram desde uma data "AAAA-MM-DD"
const daysSince = (iso) => {
  const start = new Date(iso + "T00:00:00");
  const now = new Date();
  return Math.floor((now - start) / (1000 * 60 * 60 * 24));
};

// Texto tipo "há 3 dias", "há 2 meses", "há 1 ano" — usado para mostrar
// há quanto tempo alguém é assinante do Clube
export const timeSince = (iso) => {
  if (!iso) return "—";
  const days = daysSince(iso);
  if (days <= 0) return "hoje";
  if (days === 1) return "há 1 dia";
  if (days < 30) return `há ${days} dias`;
  const months = Math.floor(days / 30);
  if (months === 1) return "há 1 mês";
  if (months < 12) return `há ${months} meses`;
  const years = Math.floor(months / 12);
  return years === 1 ? "há 1 ano" : `há ${years} anos`;
};

// Diz se o pagamento do assinante está em dia (pago nos últimos 31
// dias) ou atrasado. Sem nenhum pagamento registrado ainda, conta a
// partir da data em que ele assinou.
export const paymentStatus = (subscriber) => {
  const referenceDate = subscriber.lastPaymentDate || subscriber.startDate;
  const days = daysSince(referenceDate);
  return days <= 31 ? "em_dia" : "atrasado";
};
