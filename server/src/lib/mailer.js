import nodemailer from "nodemailer";

/**
 * ENVIO DE E-MAIL (opcional)
 * ------------------------------------------------------------------
 * Só funciona se as variáveis SMTP_HOST, SMTP_PORT, SMTP_USER e
 * SMTP_PASS estiverem configuradas no .env do servidor. Se não
 * estiverem, o sistema continua funcionando normalmente — só não
 * envia e-mails (e avisa isso no log do servidor).
 *
 * Como configurar com Gmail (exemplo):
 *   SMTP_HOST=smtp.gmail.com
 *   SMTP_PORT=465
 *   SMTP_USER=seuemail@gmail.com
 *   SMTP_PASS=sua-senha-de-app (não é a senha normal — veja o README)
 *   SMTP_FROM="Império do Corte Godoi <seuemail@gmail.com>"
 */

let transporter = null;
let configured = false;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  configured = true;
  return transporter;
}

export async function sendMail({ to, subject, html }) {
  const t = getTransporter();
  if (!t || !to) {
    console.log(`✉️  (e-mail não enviado — SMTP não configurado) Para: ${to} — Assunto: ${subject}`);
    return;
  }
  try {
    await t.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error("Falha ao enviar e-mail:", err.message);
  }
}

// E-mail de quem deve ser avisado sobre eventos do negócio (novo
// agendamento, novo assinante etc). Usa o e-mail do dono por padrão.
export function ownerNotifyEmail() {
  return process.env.OWNER_NOTIFY_EMAIL || process.env.OWNER_EMAIL;
}
