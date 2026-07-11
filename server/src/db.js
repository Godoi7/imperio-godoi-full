import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

/**
 * BANCO DE DADOS (arquivo JSON compartilhado)
 * ------------------------------------------------------------------
 * Para manter a hospedagem simples (sem precisar configurar Postgres,
 * MySQL etc.), os dados ficam guardados num único arquivo
 * `src/data/db.json`, no próprio servidor. Como o servidor agora é
 * UM SÓ para todo mundo (dono + clientes), os dados passam a ser
 * compartilhados de verdade — diferente do localStorage antigo, que
 * só existia no navegador de cada pessoa.
 *
 * Se no futuro o salão crescer muito, essa camada pode ser trocada
 * por Postgres/MySQL sem precisar mudar as rotas — só o db.js.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(__dirname, "data", "db.json");

const EMPTY_DB = {
  users: [], // { id, role: 'owner' | 'client', name, email, phone, passwordHash, referralCode, referredBy }
  services: [],
  clients: [], // registros de clientes (CRM), podem ou não ter login (userId)
  appointments: [],
  expenses: [],
  plans: [],
  subscribers: [], // assinaturas do Clube (vinculadas a um userId de cliente)
  blockedSlots: [], // dias/horários de folga, bloqueados pelo dono
  goals: [], // metas de receita mensal, uma por mês (ex: "2026-07")
  barbers: [], // profissionais que atendem na barbearia
  gallery: [], // fotos de trabalhos feitos, mostradas na página pública
  shopInfo: { address: "", hours: "", about: "" }, // dados da vitrine pública
};

function readDb() {
  if (!fs.existsSync(DB_FILE)) {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(EMPTY_DB, null, 2));
  }
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  return { ...EMPTY_DB, ...JSON.parse(raw) };
}

function writeDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Objeto único em memória, sincronizado com o arquivo a cada mudança.
let cache = readDb();

export const db = {
  get(collection) {
    return cache[collection] || [];
  },
  set(collection, value) {
    cache[collection] = value;
    writeDb(cache);
  },
  reload() {
    cache = readDb();
  },
};
