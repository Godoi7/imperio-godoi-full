import {
  LayoutDashboard,
  CalendarDays,
  Scissors,
  Users,
  Wallet,
  Crown,
  UserSquare2,
  Image,
  ShieldCheck,
} from "lucide-react";
import { uid } from "../lib/helpers";

/**
 * CONSTANTES FIXAS
 * Valores que não mudam durante o uso do sistema.
 */

// Cor de cada categoria de despesa, usada nas etiquetas do Financeiro
export const CATEGORY_COLORS = {
  Aluguel: "#a6402f",
  Equipamentos: "#8a5a2f",
  Produtos: "#c9a15a",
  Salários: "#5a6fa6",
  Marketing: "#7a3fa6",
  Energia: "#c9902f",
  Água: "#2f7fa6",
  Internet: "#3f8f5f",
  Outros: "#6b6459",
};
export const CATEGORIES = Object.keys(CATEGORY_COLORS);

// Horários disponíveis para agendar: das 09h às 19h, de hora em hora
export const HOURS = Array.from(
  { length: 11 },
  (_, i) => `${String(9 + i).padStart(2, "0")}:00`
);

// Itens do menu lateral (ícone + nome de cada página)
export const NAV = [
  { id: "dashboard", label: "Painel", icon: LayoutDashboard },
  { id: "agenda", label: "Agenda", icon: CalendarDays },
  { id: "services", label: "Serviços", icon: Scissors },
  { id: "barbers", label: "Barbeiros", icon: UserSquare2 },
  { id: "clients", label: "Clientes", icon: Users },
  { id: "financial", label: "Financeiro", icon: Wallet },
  { id: "clube", label: "Clube de Assinatura", icon: Crown },
  { id: "vitrine", label: "Vitrine Pública", icon: Image },
  { id: "admins", label: "Administradores", icon: ShieldCheck },
];

// Serviços de exemplo, usados apenas na primeira vez que o sistema abre
// (assim a tela não fica vazia). Depois disso, o dono edita como quiser.
export const SEED_SERVICES = [
  { id: uid(), name: "Corte Social", price: 35, duration: 30 },
  { id: uid(), name: "Corte + Barba", price: 55, duration: 50 },
  { id: uid(), name: "Barba Completa", price: 30, duration: 25 },
  { id: uid(), name: "Degradê Navalhado", price: 45, duration: 40 },
  { id: uid(), name: "Sobrancelha", price: 15, duration: 15 },
];

// Planos de assinatura do Clube de Fidelidade, usados apenas na primeira
// vez que o sistema abre. Depois disso, o dono edita/exclui como quiser.
export const SEED_PLANS = [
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
];
