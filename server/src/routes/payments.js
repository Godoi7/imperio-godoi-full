import express from "express";
import { requireAuth } from "../middleware/auth.js";
import { generatePix, isPixConfigured } from "../lib/pix.js";
import { uid } from "../utils.js";

const router = express.Router();

/**
 * GET /api/payments/pix?amount=59.90&label=assinatura
 * Gera o QR Code e o código "copia e cola" do Pix para o valor
 * informado. Usado tanto no pagamento da primeira mensalidade do
 * Clube quanto no sinal de 30% do agendamento.
 */
router.get("/pix", requireAuth, async (req, res) => {
  const amount = Number(req.query.amount);
  if (!amount || amount <= 0) return res.status(400).json({ error: "Valor inválido." });

  if (!isPixConfigured()) {
    return res.json({ configured: false });
  }

  const txid = `${(req.query.label || "PGTO").toUpperCase().replace(/[^A-Z0-9]/g, "")}${uid().slice(-6).toUpperCase()}`;
  const pix = await generatePix({ amount, txid });
  res.json(pix);
});

export default router;
