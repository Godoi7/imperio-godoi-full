import express from "express";
import { db } from "../db.js";
import { uid } from "../utils.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

/**
 * BARBEIROS
 * ------------------------------------------------------------------
 * Se o dono nunca cadastrar nenhum barbeiro, o sistema continua
 * funcionando exatamente como antes (agenda única, sem precisar
 * escolher profissional). Assim que houver pelo menos 1 barbeiro
 * cadastrado, o cliente passa a escolher quem vai atendê-lo.
 */

// Qualquer pessoa logada pode ver a lista (o cliente precisa escolher)
router.get("/", requireAuth, (req, res) => {
  res.json(db.get("barbers"));
});

router.post("/", requireAuth, requireAdmin, (req, res) => {
  const barbers = db.get("barbers");
  const barber = { id: uid(), active: true, ...req.body };
  barbers.push(barber);
  db.set("barbers", barbers);
  res.status(201).json(barber);
});

router.put("/:id", requireAuth, requireAdmin, (req, res) => {
  const barbers = db.get("barbers");
  const idx = barbers.findIndex((b) => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Barbeiro não encontrado." });
  barbers[idx] = { ...barbers[idx], ...req.body, id: req.params.id };
  db.set("barbers", barbers);
  res.json(barbers[idx]);
});

router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  db.set("barbers", db.get("barbers").filter((b) => b.id !== req.params.id));
  res.status(204).end();
});

export default router;
