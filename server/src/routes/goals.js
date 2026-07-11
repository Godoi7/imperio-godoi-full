import express from "express";
import { db } from "../db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

/**
 * METAS DE RECEITA MENSAL
 * Uma meta por mês, identificada pela chave "AAAA-MM" (ex: "2026-07").
 */

router.get("/", requireAuth, requireAdmin, (req, res) => {
  res.json(db.get("goals"));
});

// Cria OU atualiza a meta do mês (se já existir uma para o mesmo
// "monthKey", substitui o valor em vez de duplicar)
router.post("/", requireAuth, requireAdmin, (req, res) => {
  const { monthKey, amount } = req.body;
  const goals = db.get("goals");
  const idx = goals.findIndex((g) => g.monthKey === monthKey);
  const goal = { monthKey, amount: Number(amount) };
  if (idx === -1) goals.push(goal);
  else goals[idx] = goal;
  db.set("goals", goals);
  res.status(201).json(goal);
});

export default router;
