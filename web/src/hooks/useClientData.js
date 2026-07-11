import { useState, useEffect } from "react";
import { api } from "../lib/api";

/**
 * DADOS DO CLIENTE
 * ------------------------------------------------------------------
 * O cliente só pode ver os serviços, planos e barbeiros (para
 * escolher), e ler/criar/cancelar os PRÓPRIOS agendamentos e a
 * PRÓPRIA assinatura. Ele nunca vê dados de outros clientes, nem
 * financeiro, nem CRM.
 */
export function useClientData() {
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState([]);
  const [plans, setPlans] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [myAppointments, setMyAppointments] = useState([]);
  const [mySubscriptions, setMySubscriptions] = useState([]);
  const [referralInfo, setReferralInfo] = useState({ code: "", count: 0, names: [] });
  const [shopInfo, setShopInfo] = useState({ address: "", hours: "", about: "" });
  const [gallery, setGallery] = useState([]);
  const [toast, setToast] = useState(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const reload = async () => {
    const [s, p, b, a, sub, refs, shop] = await Promise.all([
      api.get("/services"),
      api.get("/plans"),
      api.get("/barbers"),
      api.get("/appointments/mine"),
      api.get("/subscribers/mine"),
      api.get("/auth/my-referrals"),
      api.get("/shop/public"),
    ]);
    setServices(s); setPlans(p); setBarbers(b); setMyAppointments(a); setMySubscriptions(sub);
    setReferralInfo(refs);
    setShopInfo(shop.info); setGallery(shop.gallery);
  };

  useEffect(() => {
    reload().finally(() => setLoading(false));
  }, []);

  const bookAppointment = async ({ serviceId, date, time, barberId }) => {
    const appt = await api.post("/appointments/mine", { serviceId, date, time, barberId });
    await reload();
    return appt;
  };

  const cancelAppointment = async (id) => {
    await api.del(`/appointments/mine/${id}`);
    await reload();
  };

  const subscribeToPlan = async ({ planId, contractAccepted, signatureName }) => {
    await api.post("/subscribers/mine", { planId, contractAccepted, signatureName });
    await reload();
  };

  const cancelSubscription = async (id) => {
    await api.del(`/subscribers/mine/${id}`);
    await reload();
  };

  // Avalia um corte já feito (nota de 1 a 5 + comentário opcional)
  const rateAppointment = async (id, { rating, comment }) => {
    await api.post(`/appointments/mine/${id}/rating`, { rating, comment });
    await reload();
  };

  return {
    loading, services, plans, barbers, myAppointments, mySubscriptions, referralInfo, shopInfo, gallery,
    bookAppointment, cancelAppointment, subscribeToPlan, cancelSubscription, rateAppointment,
    notify, toast,
  };
}
