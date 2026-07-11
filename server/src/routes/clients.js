import express from "express";
import { db } from "../db.js";
import { uid, onlyDigits } from "../utils.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Só o dono vê/gerencia a lista completa de clientes (CRM)
router.get("/", requireAuth, requireAdmin, (req, res) => {
  res.json(db.get("clients"));
});

router.post("/", requireAuth, requireAdmin, (req, res) => {
  const clients = db.get("clients");
  const client = { id: uid(), ...req.body };
  clients.push(client);
  db.set("clients", clients);
  res.status(201).json(client);
});

router.put("/:id", requireAuth, requireAdmin, (req, res) => {
  const clients = db.get("clients");
  const idx = clients.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Cliente não encontrado." });
  clients[idx] = { ...clients[idx], ...req.body, id: req.params.id };
  db.set("clients", clients);
  res.json(clients[idx]);
});

router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  db.set("clients", db.get("clients").filter((c) => c.id !== req.params.id));
  res.status(204).end();
});

// Usado internamente pelo dono ao criar um agendamento para alguém
// que ainda não tem cadastro: cria (ou reaproveita, pelo telefone)
// um registro de cliente sem exigir que ele tenha login.
export function upsertClientByPhone(data) {
  const clients = db.get("clients");
  const digits = onlyDigits(data.phone);
  const existing = clients.find((c) => onlyDigits(c.phone) === digits && digits);
  if (existing) {
    Object.assign(existing, data, { id: existing.id });
    db.set("clients", clients);
    return existing.id;
  }
  const newClient = { id: uid(), ...data };
  clients.push(newClient);
  db.set("clients", clients);
  return newClient.id;
}

export default router;
