import express from "express";
import { db } from "../db.js";
import { uid } from "../utils.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

/**
 * BLOQUEIOS DE AGENDA (folgas, feriados, horários indisponíveis)
 * ------------------------------------------------------------------
 * Cada bloqueio pode ser:
 *  - o DIA INTEIRO (time = null) → ninguém agenda naquele dia
 *  - um HORÁRIO específico (time = "14:00") → só aquele horário fica indisponível
 */

// Qualquer pessoa logada pode consultar os bloqueios (o cliente
// precisa saber quais dias/horários não estão disponíveis)
router.get("/", requireAuth, (req, res) => {
  res.json(db.get("blockedSlots"));
});

// Só o dono cria ou remove bloqueios
router.post("/", requireAuth, requireAdmin, (req, res) => {
  const { date, time, reason } = req.body;
  const blocked = db.get("blockedSlots");
  const entry = { id: uid(), date, time: time || null, reason: reason || "" };
  blocked.push(entry);
  db.set("blockedSlots", blocked);
  res.status(201).json(entry);
});

router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  db.set("blockedSlots", db.get("blockedSlots").filter((b) => b.id !== req.params.id));
  res.status(204).end();
});

export default router;
