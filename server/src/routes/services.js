import express from "express";
import { db } from "../db.js";
import { uid } from "../utils.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Qualquer pessoa logada (dono OU cliente) pode VER os serviços —
// o cliente precisa disso para escolher um serviço ao agendar.
router.get("/", requireAuth, (req, res) => {
  res.json(db.get("services"));
});

// Só o dono pode criar, editar ou excluir serviços
router.post("/", requireAuth, requireAdmin, (req, res) => {
  const services = db.get("services");
  const service = { id: uid(), ...req.body };
  services.push(service);
  db.set("services", services);
  res.status(201).json(service);
});

router.put("/:id", requireAuth, requireAdmin, (req, res) => {
  const services = db.get("services");
  const idx = services.findIndex((s) => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Serviço não encontrado." });
  services[idx] = { ...services[idx], ...req.body, id: req.params.id };
  db.set("services", services);
  res.json(services[idx]);
});

router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  db.set("services", db.get("services").filter((s) => s.id !== req.params.id));
  res.status(204).end();
});

export default router;
