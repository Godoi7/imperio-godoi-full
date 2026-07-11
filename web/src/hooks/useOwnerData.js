import { useState, useEffect } from "react";
import { api } from "../lib/api";

/**
 * DADOS DO DONO
 * ------------------------------------------------------------------
 * Carrega TUDO do servidor (serviços, clientes, agendamentos,
 * despesas, planos, assinantes) — só o dono tem acesso a essas rotas.
 * Mantém o mesmo formato do antigo `useBarbeariaData`, então as
 * páginas (Dashboard, Services, Clients...) não precisaram mudar.
 */
export function useOwnerData() {
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState([]);
  const [clients, setClients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [plans, setPlans] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [blockedSlots, setBlockedSlots] = useState([]);
  const [goals, setGoals] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [shopInfo, setShopInfo] = useState({ address: "", hours: "", about: "" });
  const [gallery, setGallery] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [toast, setToast] = useState(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const reload = async () => {
    const [s, c, a, e, p, sub, blocked, g, b, shop, refs, adminsList] = await Promise.all([
      api.get("/services"),
      api.get("/clients"),
      api.get("/appointments"),
      api.get("/expenses"),
      api.get("/plans"),
      api.get("/subscribers"),
      api.get("/blocked-slots"),
      api.get("/goals"),
      api.get("/barbers"),
      api.get("/shop/public"),
      api.get("/auth/referrals-overview"),
      api.get("/auth/admins"),
    ]);
    setServices(s); setClients(c); setAppointments(a);
    setExpenses(e); setPlans(p); setSubscribers(sub);
    setBlockedSlots(blocked); setGoals(g);
    setBarbers(b); setShopInfo(shop.info); setGallery(shop.gallery);
    setReferrals(refs); setAdmins(adminsList);
  };

  useEffect(() => {
    reload().finally(() => setLoading(false));
  }, []);

  // Mantém a mesma "forma" (persist.services(novaLista)...) que as
  // páginas já usavam, só que agora cada chamada sincroniza com a API.
  const persist = {
    services: async (list) => {
      const added = list.find((s) => !services.some((old) => old.id === s.id));
      const removed = services.find((old) => !list.some((s) => s.id === old.id));
      const edited = list.find((s) => {
        const old = services.find((o) => o.id === s.id);
        return old && JSON.stringify(old) !== JSON.stringify(s);
      });
      if (added) await api.post("/services", added);
      else if (removed) await api.del(`/services/${removed.id}`);
      else if (edited) await api.put(`/services/${edited.id}`, edited);
      await reload();
    },
    clients: async (list) => {
      const added = list.find((c) => !clients.some((old) => old.id === c.id));
      const removed = clients.find((old) => !list.some((c) => c.id === old.id));
      const edited = list.find((c) => {
        const old = clients.find((o) => o.id === c.id);
        return old && JSON.stringify(old) !== JSON.stringify(c);
      });
      if (added) await api.post("/clients", added);
      else if (removed) await api.del(`/clients/${removed.id}`);
      else if (edited) await api.put(`/clients/${edited.id}`, edited);
      await reload();
    },
    appointments: async (list) => {
      const added = list.find((a) => !appointments.some((old) => old.id === a.id));
      const removed = appointments.find((old) => !list.some((a) => a.id === old.id));
      if (added) await api.post("/appointments", added);
      else if (removed) await api.del(`/appointments/${removed.id}`);
      await reload();
    },
    expenses: async (list) => {
      const added = list.find((e) => !expenses.some((old) => old.id === e.id));
      const removed = expenses.find((old) => !list.some((e) => e.id === old.id));
      if (added) await api.post("/expenses", added);
      else if (removed) await api.del(`/expenses/${removed.id}`);
      await reload();
    },
    plans: async (list) => {
      const added = list.find((p) => !plans.some((old) => old.id === p.id));
      const removed = plans.find((old) => !list.some((p) => p.id === old.id));
      const edited = list.find((p) => {
        const old = plans.find((o) => o.id === p.id);
        return old && JSON.stringify(old) !== JSON.stringify(p);
      });
      if (added) await api.post("/plans", added);
      else if (removed) await api.del(`/plans/${removed.id}`);
      else if (edited) await api.put(`/plans/${edited.id}`, edited);
      await reload();
    },
    subscribers: async (list) => {
      const removed = subscribers.find((old) => !list.some((s) => s.id === old.id));
      if (removed) await api.del(`/subscribers/${removed.id}`);
      await reload();
    },
  };

  const serviceById = (id) => services.find((s) => s.id === id);
  const clientById = (id) => clients.find((c) => c.id === id);

  // Marca que o dono recebeu o pagamento deste mês (presencialmente,
  // na barbearia) de um assinante específico.
  const registerPayment = async (subscriberId) => {
    await api.post(`/subscribers/${subscriberId}/payment`, {});
    await reload();
  };

  // Bloqueia um dia inteiro (folga/feriado) ou um horário específico
  const blockSlot = async ({ date, time, reason }) => {
    await api.post("/blocked-slots", { date, time: time || null, reason });
    await reload();
  };

  // Remove um bloqueio (libera o dia/horário de novo)
  const unblockSlot = async (id) => {
    await api.del(`/blocked-slots/${id}`);
    await reload();
  };

  // Define (ou atualiza) a meta de receita de um mês específico
  const setMonthlyGoal = async (monthKey, amount) => {
    await api.post("/goals", { monthKey, amount });
    await reload();
  };

  // Barbeiros: criar, editar, excluir
  const saveBarber = async (data) => {
    if (data.id) await api.put(`/barbers/${data.id}`, data);
    else await api.post("/barbers", data);
    await reload();
  };
  const removeBarber = async (id) => {
    await api.del(`/barbers/${id}`);
    await reload();
  };

  // Vitrine pública: informações do salão + galeria de fotos
  const saveShopInfo = async (info) => {
    await api.put("/shop/info", info);
    await reload();
  };
  const addGalleryPhoto = async ({ imageBase64, caption, barberId }) => {
    await api.post("/shop/gallery", { imageBase64, caption, barberId });
    await reload();
  };
  const removeGalleryPhoto = async (id) => {
    await api.del(`/shop/gallery/${id}`);
    await reload();
  };

  // Administradores: criar e remover (o próprio backend impede
  // remover o último administrador do sistema)
  const createAdmin = async (data) => {
    await api.post("/auth/admins", data);
    await reload();
  };
  const removeAdmin = async (id) => {
    await api.del(`/auth/admins/${id}`);
    await reload();
  };

  // Confirma que o sinal de 30% de um agendamento foi recebido (Pix)
  const confirmDeposit = async (appointmentId) => {
    await api.post(`/appointments/${appointmentId}/confirm-deposit`, {});
    await reload();
  };

  return {
    loading, services, clients, appointments, expenses, plans, subscribers,
    blockedSlots, goals, barbers, shopInfo, gallery, referrals, admins,
    persist, serviceById, clientById, registerPayment, blockSlot, unblockSlot, setMonthlyGoal,
    saveBarber, removeBarber, saveShopInfo, addGalleryPhoto, removeGalleryPhoto,
    createAdmin, removeAdmin, confirmDeposit,
    notify, toast,
  };
}
