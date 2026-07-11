import jwt from "jsonwebtoken";
import { db } from "../db.js";

/**
 * AUTENTICAÇÃO E PERMISSÕES
 * ------------------------------------------------------------------
 * Todo login (administrador ou cliente) gera um token (JWT) que o
 * navegador guarda e envia em todas as próximas requisições, no
 * cabeçalho "Authorization: Bearer <token>". Aqui a gente lê esse
 * token, confirma que é válido, e descobre QUEM é a pessoa e qual o
 * PAPEL dela (role: "admin" ou "client") — isso é o que decide o
 * que ela pode ver e fazer no sistema.
 */

// Exige que exista um token válido. Preenche req.user = { id, role, ... }
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Não autenticado. Faça login novamente." });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = db.get("users").find((u) => u.id === payload.id);
    if (!user) return res.status(401).json({ error: "Usuário não encontrado." });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Sessão expirada. Faça login novamente." });
  }
}

// Só deixa passar se a pessoa logada for um ADMINISTRADOR
export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ error: "Apenas administradores podem fazer isso." });
  }
  next();
}

// Só deixa passar se a pessoa logada for CLIENTE
export function requireClient(req, res, next) {
  if (req.user?.role !== "client") {
    return res.status(403).json({ error: "Apenas clientes podem fazer isso." });
  }
  next();
}

export function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "30d" });
}

// Remove a senha antes de mandar o usuário para o front-end
export function publicUser(user) {
  const { passwordHash, resetTokenHash, resetTokenExpires, ...rest } = user;
  return rest;
}
