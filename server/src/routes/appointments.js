import express from "express";
import { db } from "../db.js";
import { uid } from "../utils.js";
import { requireAuth, requireAdmin, requireClient } from "../middleware/auth.js";
import { upsertClientByPhone } from "./clients.js";
import { sendMail, ownerNotifyEmail } from "../lib/mailer.js";
import { fmtDatePt } from "../lib/format.js";

const router = express.Router();

// Percentual do sinal cobrado do cliente no ato do agendamento, para
// reduzir faltas/cancelamentos de última hora
const DEPOSIT_PERCENT = 0.3;

// Grade de horários do salão (mesma usada no front-end, em HOURS)
const HOURS = Array.from({ length: 11 }, (_, i) => `${String(9 + i).padStart(2, "0")}:00`);

// Acha (ou cria) o registro de cliente (CRM) ligado à conta logada
function myClientRecord(user) {
  const clients = db.get("clients");
  let record = clients.find((c) => c.userId === user.id);
  if (!record) {
    record = { id: uid(), userId: user.id, name: user.name, phone: user.phone, email: user.email };
    clients.push(record);
    db.set("clients", clients);
  }
  return record;
}

// Quantos "slots" de 1 hora um serviço ocupa, baseado na duração dele
// (ex: 90 minutos = 2 horários seguidos bloqueados)
function slotsForDuration(minutes) {
  return Math.max(1, Math.ceil((minutes || 60) / 60));
}

// Calcula, para um dia (e opcionalmente um barbeiro específico), quais
// horários já estão ocupados e se o dia inteiro está fechado.
// Se a barbearia tiver barbeiros cadastrados, a ocupação é POR
// BARBEIRO (dois clientes podem escolher o mesmo horário, com
// barbeiros diferentes). Sem barbeiros cadastrados, funciona como
// antes: uma agenda única para o salão inteiro.
function getOccupiedInfo(date, barberId) {
  const services = db.get("services");
  const hasBarbers = db.get("barbers").length > 0;

  let appointments = db.get("appointments").filter((a) => a.date === date);
  if (hasBarbers && barberId) {
    appointments = appointments.filter((a) => a.barberId === barberId);
  }

  const blocked = db.get("blockedSlots").filter((b) => b.date === date);
  const dayClosed = blocked.some((b) => !b.time);
  const blockedTimes = new Set(blocked.filter((b) => b.time).map((b) => b.time));

  for (const appt of appointments) {
    const service = services.find((s) => s.id === appt.serviceId);
    const slots = slotsForDuration(service?.duration);
    const startIdx = HOURS.indexOf(appt.time);
    if (startIdx === -1) continue;
    for (let i = 0; i < slots; i++) {
      if (HOURS[startIdx + i]) blockedTimes.add(HOURS[startIdx + i]);
    }
  }

  return { dayClosed, times: dayClosed ? [...HOURS] : [...blockedTimes] };
}

// Qualquer pessoa logada pode consultar quais horários já estão
// ocupados/bloqueados num dia — usado na tela de agendamento
router.get("/occupied", requireAuth, (req, res) => {
  const { date, barberId } = req.query;
  res.json(getOccupiedInfo(date, barberId));
});

// DONO: vê todos os agendamentos, de todos os clientes
router.get("/", requireAuth, requireAdmin, (req, res) => {
  res.json(db.get("appointments"));
});

// CLIENTE: vê só os agendamentos dele
router.get("/mine", requireAuth, requireClient, (req, res) => {
  const me = myClientRecord(req.user);
  const mine = db.get("appointments").filter((a) => a.clientId === me.id);
  res.json(mine);
});

// DONO cria um agendamento para um cliente já existente OU novo
router.post("/", requireAuth, requireAdmin, (req, res) => {
  const { serviceId, date, time, clientId, newClient, barberId } = req.body;
  const finalClientId = newClient ? upsertClientByPhone(newClient) : clientId;

  const appointments = db.get("appointments");
  const appt = { id: uid(), clientId: finalClientId, serviceId, date, time, barberId: barberId || null, status: "agendado", reminderSent: false };
  appointments.push(appt);
  db.set("appointments", appointments);
  res.status(201).json(appt);
});

// CLIENTE cria um agendamento só para ele mesmo, respeitando a
// duração do serviço e os dias/horários bloqueados pelo dono
router.post("/mine", requireAuth, requireClient, (req, res) => {
  const { serviceId, date, time, barberId } = req.body;
  const me = myClientRecord(req.user);

  const { times: occupied, dayClosed } = getOccupiedInfo(date, barberId);
  if (dayClosed) return res.status(409).json({ error: "A barbearia está fechada neste dia. Escolha outra data." });
  if (occupied.includes(time)) return res.status(409).json({ error: "Este horário já foi reservado. Escolha outro." });

  const appt = {
    id: uid(),
    clientId: me.id,
    serviceId,
    date,
    time,
    barberId: barberId || null,
    status: "agendado",
    reminderSent: false,
    depositAmount: Math.round((db.get("services").find((s) => s.id === serviceId)?.price || 0) * DEPOSIT_PERCENT * 100) / 100,
    depositPaid: false,
  };
  const appointments = db.get("appointments");
  appointments.push(appt);
  db.set("appointments", appointments);

  const service = db.get("services").find((s) => s.id === serviceId);
  const barber = barberId ? db.get("barbers").find((b) => b.id === barberId) : null;
  sendMail({
    to: me.email,
    subject: "Agendamento confirmado — Império do Corte Godoi",
    html: `<p>Olá ${me.name}, seu horário foi confirmado:</p>
      <p><b>${service?.name || "Serviço"}</b> em ${fmtDatePt(date)} às ${time}${barber ? ` com ${barber.name}` : ""}.</p>
      ${appt.depositAmount ? `<p>Para garantir o horário, é necessário pagar o sinal de R$ ${appt.depositAmount.toFixed(2)} (30% do valor do serviço) via Pix.</p>` : ""}`,
  });
  sendMail({
    to: ownerNotifyEmail(),
    subject: "Novo agendamento recebido",
    html: `<p>${me.name} agendou <b>${service?.name || "um serviço"}</b> para ${fmtDatePt(date)} às ${time}.</p>`,
  });

  res.status(201).json(appt);
});

// DONO exclui qualquer agendamento
router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  db.set("appointments", db.get("appointments").filter((a) => a.id !== req.params.id));
  res.status(204).end();
});

// CLIENTE cancela apenas um agendamento que seja dele
router.delete("/mine/:id", requireAuth, requireClient, (req, res) => {
  const me = myClientRecord(req.user);
  const appointments = db.get("appointments");
  const target = appointments.find((a) => a.id === req.params.id);
  if (!target || target.clientId !== me.id) {
    return res.status(404).json({ error: "Agendamento não encontrado." });
  }
  db.set("appointments", appointments.filter((a) => a.id !== req.params.id));

  const service = db.get("services").find((s) => s.id === target.serviceId);
  sendMail({
    to: me.email,
    subject: "Agendamento cancelado — Império do Corte Godoi",
    html: `<p>Seu agendamento de <b>${service?.name || "serviço"}</b> em ${fmtDatePt(target.date)} às ${target.time} foi cancelado.</p>`,
  });

  res.status(204).end();
});

// CLIENTE avalia um corte já feito (nota de 1 a 5 + comentário opcional)
router.post("/mine/:id/rating", requireAuth, requireClient, (req, res) => {
  const { rating, comment } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: "A nota precisa ser de 1 a 5." });
  }
  const me = myClientRecord(req.user);
  const appointments = db.get("appointments");
  const target = appointments.find((a) => a.id === req.params.id);
  if (!target || target.clientId !== me.id) {
    return res.status(404).json({ error: "Agendamento não encontrado." });
  }
  target.rating = Number(rating);
  target.reviewComment = comment || "";
  db.set("appointments", appointments);
  res.json(target);
});

// DONO confirma que recebeu o sinal de 30% de um agendamento
router.post("/:id/confirm-deposit", requireAuth, requireAdmin, (req, res) => {
  const appointments = db.get("appointments");
  const target = appointments.find((a) => a.id === req.params.id);
  if (!target) return res.status(404).json({ error: "Agendamento não encontrado." });
  target.depositPaid = true;
  db.set("appointments", appointments);
  res.json(target);
});

export default router;
