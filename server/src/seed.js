import bcrypt from "bcryptjs";
import { db } from "./db.js";
import { uid } from "./utils.js";

/**
 * DADOS INICIAIS (SEED)
 * ------------------------------------------------------------------
 * Roda uma vez, quando o servidor liga. Garante que:
 *  1) Exista uma conta de ADMINISTRADOR (criada a partir das
 *     variáveis de ambiente OWNER_EMAIL / OWNER_PASSWORD do arquivo
 *     .env — os nomes das variáveis continuam os mesmos de antes,
 *     para não precisar mexer na configuração já feita no Render).
 *     A partir daqui, esse administrador pode criar outros
 *     administradores direto pelo sistema, sem precisar mexer no .env.
 *  2) Existam serviços e planos de exemplo, só para o sistema não
 *     abrir vazio na primeira vez.
 */
export async function seedDatabase() {
  const users = db.get("users");
  const adminExists = users.some((u) => u.role === "admin");

  if (!adminExists) {
    const passwordHash = await bcrypt.hash(process.env.OWNER_PASSWORD || "troque-esta-senha", 10);
    users.push({
      id: uid(),
      role: "admin",
      name: process.env.OWNER_NAME || "Administrador",
      email: (process.env.OWNER_EMAIL || "admin@imperiodocortegodoi.com").toLowerCase(),
      phone: "",
      passwordHash,
    });
    db.set("users", users);
    console.log(`✔ Conta de administrador criada: ${process.env.OWNER_EMAIL}`);
  }

  const services = db.get("services");
  if (services.length === 0) {
    db.set("services", [
      { id: uid(), name: "Corte Social", price: 35, duration: 30 },
      { id: uid(), name: "Corte + Barba", price: 55, duration: 50 },
      { id: uid(), name: "Barba Completa", price: 30, duration: 25 },
      { id: uid(), name: "Degradê Navalhado", price: 45, duration: 40 },
      { id: uid(), name: "Sobrancelha", price: 15, duration: 15 },
    ]);
  }

  const plans = db.get("plans");
  if (plans.length === 0) {
    db.set("plans", [
      {
        id: uid(),
        name: "Plano Básico",
        description: "Cabelo e Barba",
        price: 79.9,
        highlight: "Permitido apenas 1 corte por semana",
      },
      {
        id: uid(),
        name: "Plano Premium",
        description: "Combo Completo — Cabelo, Barba, Sobrancelha e mais",
        price: 149.9,
        highlight: "Uso liberado: Pode cortar todo dia",
      },
    ]);
  }
}
