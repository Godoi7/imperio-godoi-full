import express from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { db } from "../db.js";
import { uid, onlyDigits } from "../utils.js";
import { requireAuth, requireAdmin, requireClient, signToken, publicUser } from "../middleware/auth.js";
import { sendMail } from "../lib/mailer.js";

const router = express.Router();
const googleClient = process.env.GOOGLE_CLIENT_ID ? new OAuth2Client(process.env.GOOGLE_CLIENT_ID) : null;

// Gera um código de indicação curto e fácil de compartilhar, ex: "GODOI7X3K"
function generateReferralCode(name) {
  const prefix = (name || "AMIGO").replace(/[^a-zA-Z]/g, "").slice(0, 5).toUpperCase() || "AMIGO";
  return `${prefix}${uid().slice(-4).toUpperCase()}`;
}

// Cria (ou reaproveita, pelo telefone/e-mail) o registro de cliente no
// CRM do administrador, ligado a uma conta de login pelo campo userId.
function linkCrmClient({ userId, name, phone, email }) {
  const clients = db.get("clients");
  const digits = onlyDigits(phone);
  const existing = digits
    ? clients.find((c) => onlyDigits(c.phone) === digits)
    : clients.find((c) => c.email === email);
  if (existing) {
    existing.userId = userId;
    existing.email = email;
    if (phone) existing.phone = phone;
    db.set("clients", clients);
  } else {
    clients.push({ id: uid(), userId, name, phone: phone || "", email });
    db.set("clients", clients);
  }
}

/* ==================================================================== */
/* ADMINISTRADOR — login e gestão                                        */
/* ==================================================================== */

/**
 * POST /api/auth/admin/login
 * Login de administrador. A primeira conta é criada automaticamente
 * pelo seed.js (a partir do .env). A partir daí, admins podem criar
 * outros admins direto pelo sistema (ver rotas abaixo).
 */
router.post("/admin/login", async (req, res) => {
  const { email, password } = req.body;
  const user = db.get("users").find((u) => u.role === "admin" && u.email === (email || "").toLowerCase());
  if (!user || !user.passwordHash) return res.status(401).json({ error: "E-mail ou senha inválidos." });

  const ok = await bcrypt.compare(password || "", user.passwordHash);
  if (!ok) return res.status(401).json({ error: "E-mail ou senha inválidos." });

  res.json({ token: signToken(user), user: publicUser(user) });
});

/**
 * GET /api/auth/admins
 * Lista todos os administradores (visível só para administradores).
 */
router.get("/admins", requireAuth, requireAdmin, (req, res) => {
  const admins = db.get("users").filter((u) => u.role === "admin").map(publicUser);
  res.json(admins);
});

/**
 * POST /api/auth/admins
 * Cria um novo administrador, direto pelo sistema (sem precisar
 * mexer no .env). Só um administrador já logado pode fazer isso.
 */
router.post("/admins", requireAuth, requireAdmin, async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Preencha nome, e-mail e senha." });
  }
  const users = db.get("users");
  if (users.some((u) => u.email === email.toLowerCase())) {
    return res.status(409).json({ error: "Já existe uma conta com este e-mail." });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const newAdmin = { id: uid(), role: "admin", name, email: email.toLowerCase(), phone: "", passwordHash };
  users.push(newAdmin);
  db.set("users", users);
  res.status(201).json(publicUser(newAdmin));
});

/**
 * DELETE /api/auth/admins/:id
 * Remove um administrador — não deixa remover a si mesmo se for o
 * único administrador restante (para nunca ficar sem acesso).
 */
router.delete("/admins/:id", requireAuth, requireAdmin, (req, res) => {
  const users = db.get("users");
  const admins = users.filter((u) => u.role === "admin");
  if (admins.length <= 1) {
    return res.status(400).json({ error: "Não é possível remover o único administrador do sistema." });
  }
  db.set("users", users.filter((u) => u.id !== req.params.id));
  res.status(204).end();
});

/* ==================================================================== */
/* CLIENTE — cadastro, login e login com Google                         */
/* ==================================================================== */

router.post("/client/register", async (req, res) => {
  const { name, phone, email, password, referralCode } = req.body;
  if (!name || !phone || !email || !password) {
    return res.status(400).json({ error: "Preencha nome, telefone, e-mail e senha." });
  }

  const users = db.get("users");
  const emailTaken = users.some((u) => u.email === email.toLowerCase());
  if (emailTaken) return res.status(409).json({ error: "Já existe uma conta com este e-mail." });

  let referredBy = null;
  if (referralCode) {
    const referrer = users.find((u) => u.referralCode === referralCode.trim().toUpperCase());
    if (referrer) referredBy = referrer.id;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = {
    id: uid(),
    role: "client",
    name,
    email: email.toLowerCase(),
    phone,
    passwordHash,
    referralCode: generateReferralCode(name),
    referredBy,
  };
  users.push(newUser);
  db.set("users", users);
  linkCrmClient({ userId: newUser.id, name, phone, email });

  sendMail({
    to: email,
    subject: "Bem-vindo ao Império do Corte Godoi!",
    html: `<p>Olá ${name},</p><p>Sua conta foi criada com sucesso. Seu código de indicação é <b>${newUser.referralCode}</b> — compartilhe com amigos!</p>`,
  });

  res.status(201).json({ token: signToken(newUser), user: publicUser(newUser) });
});

router.post("/client/login", async (req, res) => {
  const { email, password } = req.body;
  const user = db.get("users").find((u) => u.role === "client" && u.email === (email || "").toLowerCase());
  if (!user || !user.passwordHash) return res.status(401).json({ error: "E-mail ou senha inválidos." });

  const ok = await bcrypt.compare(password || "", user.passwordHash);
  if (!ok) return res.status(401).json({ error: "E-mail ou senha inválidos." });

  res.json({ token: signToken(user), user: publicUser(user) });
});

/**
 * POST /api/auth/client/google
 * Login/cadastro de cliente usando a conta do Google. O front-end
 * manda o "credential" (um token assinado pelo Google) que a gente
 * confere aqui no servidor antes de confiar nele.
 *
 * Exige a variável GOOGLE_CLIENT_ID configurada no .env do servidor
 * (veja o README para o passo a passo de como criar isso no Google
 * Cloud Console — é gratuito).
 */
router.post("/client/google", async (req, res) => {
  if (!googleClient) {
    return res.status(503).json({ error: "Login com Google não está configurado neste servidor ainda." });
  }
  const { credential } = req.body;
  if (!credential) return res.status(400).json({ error: "Credencial do Google não informada." });

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
    payload = ticket.getPayload();
  } catch {
    return res.status(401).json({ error: "Não foi possível confirmar sua conta do Google." });
  }

  const email = (payload.email || "").toLowerCase();
  if (!email) return res.status(400).json({ error: "Sua conta do Google não tem e-mail público." });

  const users = db.get("users");
  let user = users.find((u) => u.email === email);

  if (user && user.role !== "client") {
    return res.status(403).json({ error: "Este e-mail já é usado por uma conta de administrador." });
  }

  if (!user) {
    user = {
      id: uid(),
      role: "client",
      name: payload.name || email.split("@")[0],
      email,
      phone: "",
      passwordHash: null, // conta só acessível via Google
      googleId: payload.sub,
      referralCode: generateReferralCode(payload.name),
      referredBy: null,
    };
    users.push(user);
    db.set("users", users);
    linkCrmClient({ userId: user.id, name: user.name, phone: "", email });
  } else if (!user.googleId) {
    user.googleId = payload.sub;
    db.set("users", users);
  }

  res.json({ token: signToken(user), user: publicUser(user) });
});

/* ==================================================================== */
/* ESQUECI MINHA SENHA (admin e cliente)                                 */
/* ==================================================================== */

/**
 * POST /api/auth/forgot-password
 * Gera um código temporário e manda por e-mail (se o servidor tiver
 * SMTP configurado). Por segurança, a resposta é sempre a mesma,
 * exista ou não uma conta com esse e-mail — assim ninguém descobre
 * quais e-mails estão cadastrados só tentando.
 */
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  const users = db.get("users");
  const user = users.find((u) => u.email === (email || "").toLowerCase() && u.passwordHash);

  if (user) {
    const rawToken = crypto.randomBytes(32).toString("hex");
    user.resetTokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    user.resetTokenExpires = Date.now() + 1000 * 60 * 30; // 30 minutos
    db.set("users", users);

    const resetLink = `${process.env.CLIENT_ORIGIN || ""}/redefinir-senha?token=${rawToken}&email=${encodeURIComponent(user.email)}`;
    sendMail({
      to: user.email,
      subject: "Redefinir sua senha — Império do Corte Godoi",
      html: `<p>Olá ${user.name},</p><p>Clique no link abaixo para escolher uma nova senha (válido por 30 minutos):</p><p><a href="${resetLink}">${resetLink}</a></p><p>Se você não pediu isso, pode ignorar este e-mail.</p>`,
    });
    console.log(`🔑 Link de redefinição de senha (${user.email}): ${resetLink}`);
  }

  res.json({ message: "Se este e-mail estiver cadastrado, enviamos um link para redefinir a senha." });
});

/**
 * POST /api/auth/reset-password
 * Confirma o código recebido por e-mail e troca a senha.
 */
router.post("/reset-password", async (req, res) => {
  const { email, token, newPassword } = req.body;
  if (!email || !token || !newPassword) {
    return res.status(400).json({ error: "Preencha todos os campos." });
  }
  const users = db.get("users");
  const user = users.find((u) => u.email === email.toLowerCase());
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  if (!user || user.resetTokenHash !== tokenHash || !user.resetTokenExpires || user.resetTokenExpires < Date.now()) {
    return res.status(400).json({ error: "Link inválido ou expirado. Peça um novo." });
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  delete user.resetTokenHash;
  delete user.resetTokenExpires;
  db.set("users", users);

  res.json({ message: "Senha redefinida com sucesso." });
});

/* ==================================================================== */
/* SESSÃO E INDICAÇÕES                                                   */
/* ==================================================================== */

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

/**
 * PUT /api/auth/me/phone
 * Usado logo após o cadastro com Google (que não devolve telefone).
 * O cliente precisa completar o telefone antes de usar o resto do
 * sistema — ver ProtectedRoute no front-end.
 */
router.put("/me/phone", requireAuth, requireClient, (req, res) => {
  const { phone } = req.body;
  if (!phone || phone.replace(/\D/g, "").length < 10) {
    return res.status(400).json({ error: "Informe um telefone válido, com DDD." });
  }
  const users = db.get("users");
  const user = users.find((u) => u.id === req.user.id);
  user.phone = phone;
  db.set("users", users);

  const clients = db.get("clients");
  const clientRecord = clients.find((c) => c.userId === user.id);
  if (clientRecord) {
    clientRecord.phone = phone;
    db.set("clients", clients);
  }

  res.json({ user: publicUser(user) });
});

router.get("/my-referrals", requireAuth, requireClient, (req, res) => {
  const referred = db.get("users").filter((u) => u.referredBy === req.user.id);
  res.json({
    code: req.user.referralCode,
    count: referred.length,
    names: referred.map((u) => u.name),
  });
});

router.get("/referrals-overview", requireAuth, requireAdmin, (req, res) => {
  const clientUsers = db.get("users").filter((u) => u.role === "client");
  const overview = clientUsers.map((u) => ({
    name: u.name,
    email: u.email,
    referralCode: u.referralCode,
    referredCount: clientUsers.filter((c) => c.referredBy === u.id).length,
  }));
  res.json(overview);
});

export default router;
