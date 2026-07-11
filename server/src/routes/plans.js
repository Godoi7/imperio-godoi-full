import express from "express";
import { db } from "../db.js";
import { uid } from "../utils.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Qualquer pessoa logada pode VER os planos (o cliente precisa ver
// para escolher e assinar)
router.get("/", requireAuth, (req, res) => {
  res.json(db.get("plans"));
});

// Só o dono cria, edita ou exclui planos
router.post("/", requireAuth, requireAdmin, (req, res) => {
  const plans = db.get("plans");
  const plan = { id: uid(), ...req.body, price: Number(req.body.price) };
  plans.push(plan);
  db.set("plans", plans);
  res.status(201).json(plan);
});

router.put("/:id", requireAuth, requireAdmin, (req, res) => {
  const plans = db.get("plans");
  const idx = plans.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Plano não encontrado." });
  plans[idx] = { ...plans[idx], ...req.body, id: req.params.id, price: Number(req.body.price) };
  db.set("plans", plans);
  res.json(plans[idx]);
});

router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  db.set("plans", db.get("plans").filter((p) => p.id !== req.params.id));
  res.status(204).end();
});

export default router;
