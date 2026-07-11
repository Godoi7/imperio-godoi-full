import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import { seedDatabase } from "./seed.js";
import { startReminderScheduler } from "./lib/reminders.js";
import authRoutes from "./routes/auth.js";
import servicesRoutes from "./routes/services.js";
import clientsRoutes from "./routes/clients.js";
import appointmentsRoutes from "./routes/appointments.js";
import expensesRoutes from "./routes/expenses.js";
import plansRoutes from "./routes/plans.js";
import subscribersRoutes from "./routes/subscribers.js";
import blockedSlotsRoutes from "./routes/blockedSlots.js";
import goalsRoutes from "./routes/goals.js";
import barbersRoutes from "./routes/barbers.js";
import shopRoutes from "./routes/shop.js";
import paymentsRoutes from "./routes/payments.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*" }));
// Limite maior que o padrão (100kb) porque as fotos da galeria viajam
// como texto em base64 dentro do corpo da requisição.
app.use(express.json({ limit: "8mb" }));

// Todas as rotas da API ficam sob /api/...
app.use("/api/auth", authRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/clients", clientsRoutes);
app.use("/api/appointments", appointmentsRoutes);
app.use("/api/expenses", expensesRoutes);
app.use("/api/plans", plansRoutes);
app.use("/api/subscribers", subscribersRoutes);
app.use("/api/blocked-slots", blockedSlotsRoutes);
app.use("/api/goals", goalsRoutes);
app.use("/api/barbers", barbersRoutes);
app.use("/api/shop", shopRoutes);
app.use("/api/payments", paymentsRoutes);

app.get("/api/health", (req, res) => res.json({ ok: true }));

// Em produção, o próprio servidor entrega os arquivos do front-end
// já compilados (pasta web/dist), então você só precisa hospedar
// ESTE servidor — não precisa de dois serviços separados.
const webDist = path.join(__dirname, "..", "..", "web", "dist");
app.use(express.static(webDist));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  res.sendFile(path.join(webDist, "index.html"), (err) => {
    if (err) next();
  });
});

const PORT = process.env.PORT || 4000;

seedDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`\n💈 Império do Corte Godoi — servidor rodando na porta ${PORT}`);
    console.log(`   API disponível em http://localhost:${PORT}/api\n`);
  });
  startReminderScheduler();
});
