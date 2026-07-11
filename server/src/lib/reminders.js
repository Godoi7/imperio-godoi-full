import { db } from "../db.js";
import { sendMail } from "./mailer.js";
import { fmtDatePt } from "./format.js";

/**
 * LEMBRETE AUTOMÁTICO — 1 HORA ANTES DO AGENDAMENTO
 * ------------------------------------------------------------------
 * A cada 5 minutos, o servidor verifica se existe algum agendamento
 * começando entre 55 e 65 minutos a partir de agora, e ainda não
 * avisado (reminderSent: false) — se sim, manda um e-mail de lembrete
 * para o cliente e marca como avisado (pra não mandar de novo).
 *
 * Isso só funciona por E-MAIL, porque exige o SMTP configurado
 * (veja SMTP_* no .env). Lembrete automático por WHATSAPP exigiria
 * uma API paga (Twilio ou Meta WhatsApp Business), que este sistema
 * não usa por padrão — o botão de WhatsApp que já existe no painel
 * continua sendo manual (você clica e envia).
 */
const CHECK_INTERVAL_MS = 5 * 60 * 1000; // a cada 5 minutos

function combineDateTime(date, time) {
  return new Date(`${date}T${time}:00`);
}

async function checkAndSendReminders() {
  const now = new Date();
  const appointments = db.get("appointments");
  const clients = db.get("clients");
  const services = db.get("services");
  let changed = false;

  for (const appt of appointments) {
    if (appt.reminderSent) continue;
    const apptTime = combineDateTime(appt.date, appt.time);
    const minutesUntil = (apptTime - now) / (1000 * 60);

    // Janela de 55 a 65 minutos antes do horário marcado
    if (minutesUntil >= 55 && minutesUntil <= 65) {
      const client = clients.find((c) => c.id === appt.clientId);
      const service = services.find((s) => s.id === appt.serviceId);
      if (client?.email) {
        await sendMail({
          to: client.email,
          subject: "Seu horário é daqui a 1 hora! — Império do Corte Godoi",
          html: `<p>Olá ${client.name}, passando pra lembrar: seu horário de <b>${service?.name || "serviço"}</b> é hoje às <b>${appt.time}</b> (${fmtDatePt(appt.date)}).</p><p>Te esperamos!</p>`,
        });
      }
      appt.reminderSent = true;
      changed = true;
    }
  }

  if (changed) db.set("appointments", appointments);
}

export function startReminderScheduler() {
  // Roda uma vez ao ligar o servidor, e depois a cada 5 minutos
  checkAndSendReminders().catch((err) => console.error("Erro ao checar lembretes:", err.message));
  setInterval(() => {
    checkAndSendReminders().catch((err) => console.error("Erro ao checar lembretes:", err.message));
  }, CHECK_INTERVAL_MS);
  console.log("⏰ Lembretes automáticos por e-mail ativados (checagem a cada 5 minutos).");
}
