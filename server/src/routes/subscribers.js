import express from "express";
import { db } from "../db.js";
import { uid } from "../utils.js";
import { requireAuth, requireAdmin, requireClient } from "../middleware/auth.js";
import { sendMail, ownerNotifyEmail } from "../lib/mailer.js";

const router = express.Router();

// DONO: vê todos os assinantes do Clube de Fidelidade
router.get("/", requireAuth, requireAdmin, (req, res) => {
  res.json(db.get("subscribers"));
});

// CLIENTE: vê a própria assinatura (se tiver)
router.get("/mine", requireAuth, requireClient, (req, res) => {
  const mine = db.get("subscribers").filter((s) => s.userId === req.user.id);
  res.json(mine);
});

// CLIENTE assina um plano. Exige aceite do contrato (contractAccepted)
// e o nome digitado como assinatura (signatureName) — sem isso, não
// entra como assinatura válida.
router.post("/mine", requireAuth, requireClient, (req, res) => {
  const { planId, contractAccepted, signatureName } = req.body;
  if (!contractAccepted || !signatureName) {
    return res.status(400).json({ error: "É necessário aceitar o contrato e informar o nome como assinatura." });
  }
  const plans = db.get("plans");
  const plan = plans.find((p) => p.id === planId);
  if (!plan) return res.status(404).json({ error: "Plano não encontrado." });

  const subscribers = db.get("subscribers");
  const subscription = {
    id: uid(),
    userId: req.user.id,
    name: req.user.name,
    phone: req.user.phone,
    planId,
    startDate: new Date().toISOString().slice(0, 10),
    status: "ativo",
    contractAccepted: true,
    signatureName,
    signedAt: new Date().toISOString(),
    payments: [], // pagamentos são registrados manualmente pelo dono (POST /:id/payment)
    lastPaymentDate: null,
  };
  subscribers.push(subscription);
  db.set("subscribers", subscribers);

  sendMail({
    to: req.user.email,
    subject: `Assinatura confirmada — ${plan.name}`,
    html: `<p>Olá ${req.user.name}, sua assinatura do <b>${plan.name}</b> (${plan.highlight}) foi confirmada.</p>
      <p>Lembre-se: o pagamento de R$ ${plan.price.toFixed(2)} é feito mensalmente, presencialmente, na barbearia.</p>`,
  });
  sendMail({
    to: ownerNotifyEmail(),
    subject: "Novo assinante do Clube",
    html: `<p>${req.user.name} assinou o plano <b>${plan.name}</b>.</p>`,
  });

  res.status(201).json(subscription);
});

// DONO cancela a assinatura de qualquer cliente
router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  db.set("subscribers", db.get("subscribers").filter((s) => s.id !== req.params.id));
  res.status(204).end();
});

// DONO registra que recebeu o pagamento deste mês (dinheiro/débito
// direto na barbearia — não é cobrança automática). Guarda a data e
// o valor pago, para o histórico de "está em dia ou atrasado".
router.post("/:id/payment", requireAuth, requireAdmin, (req, res) => {
  const subscribers = db.get("subscribers");
  const sub = subscribers.find((s) => s.id === req.params.id);
  if (!sub) return res.status(404).json({ error: "Assinatura não encontrada." });

  const plans = db.get("plans");
  const plan = plans.find((p) => p.id === sub.planId);

  if (!sub.payments) sub.payments = [];
  sub.payments.push({
    date: new Date().toISOString().slice(0, 10),
    amount: plan?.price || 0,
  });
  sub.lastPaymentDate = sub.payments[sub.payments.length - 1].date;

  db.set("subscribers", subscribers);
  res.status(201).json(sub);
});

// CLIENTE cancela apenas a própria assinatura
router.delete("/mine/:id", requireAuth, requireClient, (req, res) => {
  const subscribers = db.get("subscribers");
  const target = subscribers.find((s) => s.id === req.params.id);
  if (!target || target.userId !== req.user.id) {
    return res.status(404).json({ error: "Assinatura não encontrada." });
  }
  db.set("subscribers", subscribers.filter((s) => s.id !== req.params.id));
  res.status(204).end();
});

export default router;
