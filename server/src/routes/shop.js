import express from "express";
import { db } from "../db.js";
import { uid } from "../utils.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

/**
 * VITRINE PÚBLICA DA BARBEARIA
 * ------------------------------------------------------------------
 * Diferente das outras rotas, esta é a ÚNICA parte do sistema que
 * qualquer pessoa pode ver SEM estar logada — é a página inicial que
 * atrai novos clientes antes de entrarem/se cadastrarem.
 */

// PÚBLICO (sem login): informações do salão + galeria de fotos + barbeiros
// (usado tanto na vitrine pública quanto na aba "Vitrine" do cliente logado)
router.get("/public", (req, res) => {
  res.json({
    info: db.get("shopInfo"),
    gallery: db.get("gallery"),
    barbers: db.get("barbers").filter((b) => b.active !== false),
  });
});

// DONO: atualiza endereço, horário de funcionamento e "sobre"
router.put("/info", requireAuth, requireAdmin, (req, res) => {
  const { address, hours, about } = req.body;
  const info = { address: address || "", hours: hours || "", about: about || "" };
  db.set("shopInfo", info);
  res.json(info);
});

// DONO: adiciona uma foto na galeria (imagem em base64, já redimensionada
// no navegador). Pode marcar de qual barbeiro é a foto — se não marcar,
// entra como "Geral" (do salão, sem barbeiro específico).
router.post("/gallery", requireAuth, requireAdmin, (req, res) => {
  const { imageBase64, caption, barberId } = req.body;
  if (!imageBase64) return res.status(400).json({ error: "Nenhuma imagem enviada." });

  const gallery = db.get("gallery");
  const photo = { id: uid(), imageBase64, caption: caption || "", barberId: barberId || null };
  gallery.push(photo);
  db.set("gallery", gallery);
  res.status(201).json(photo);
});

router.delete("/gallery/:id", requireAuth, requireAdmin, (req, res) => {
  db.set("gallery", db.get("gallery").filter((g) => g.id !== req.params.id));
  res.status(204).end();
});

export default router;
