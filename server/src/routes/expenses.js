import express from "express";
import { db } from "../db.js";
import { uid } from "../utils.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Despesas são informação financeira sensível: só o dono tem acesso
router.get("/", requireAuth, requireAdmin, (req, res) => {
  res.json(db.get("expenses"));
});

router.post("/", requireAuth, requireAdmin, (req, res) => {
  const expenses = db.get("expenses");
  const expense = { id: uid(), ...req.body, amount: Number(req.body.amount) };
  expenses.push(expense);
  db.set("expenses", expenses);
  res.status(201).json(expense);
});

router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  db.set("expenses", db.get("expenses").filter((e) => e.id !== req.params.id));
  res.status(204).end();
});

export default router;
