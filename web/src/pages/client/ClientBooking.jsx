import { useState, useEffect } from "react";
import { Clock, CalendarCheck, ArrowRight, ArrowLeft, Trash2, Ban } from "lucide-react";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import StarRating from "../../components/ui/StarRating";
import PixPayment from "../../components/PixPayment";
import { HOURS } from "../../data/constants";
import { brl, todayISO, fmtDatePt } from "../../lib/helpers";
import { api } from "../../lib/api";

// Área do Cliente: escolher serviço, data/horário livre, e confirmar.
// Também mostra os próprios agendamentos (próximos e já feitos), com
// opção de cancelar os próximos e avaliar os já feitos.
export default function ClientBooking({ services, barbers, myAppointments, bookAppointment, cancelAppointment, rateAppointment, notify }) {
  const [step, setStep] = useState(1);
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState("");
  const [barberId, setBarberId] = useState("");
  const [occupied, setOccupied] = useState([]);
  const [dayClosed, setDayClosed] = useState(false);
  const [done, setDone] = useState(null);
  const [ratingDraft, setRatingDraft] = useState({}); // { [appointmentId]: nota }

  const service = services.find((s) => s.id === serviceId);
  const today = todayISO();

  // Busca no servidor quais horários já estão ocupados/bloqueados nesse dia
  // (e, se houver barbeiro escolhido, considera só a agenda dele)
  useEffect(() => {
    if (step !== 2) return;
    const query = barberId ? `date=${date}&barberId=${barberId}` : `date=${date}`;
    api
      .get(`/appointments/occupied?${query}`)
      .then((res) => { setOccupied(res.times || []); setDayClosed(!!res.dayClosed); })
      .catch(() => { setOccupied([]); setDayClosed(false); });
  }, [date, step, barberId]);

  const confirm = async () => {
    try {
      const appt = await bookAppointment({ serviceId, date, time, barberId: barberId || null });
      notify("Agendamento confirmado!");
      setDone({ service, date, time, barberId, depositAmount: appt?.depositAmount });
    } catch (err) {
      notify(err.message);
    }
  };

  const submitRating = async (id) => {
    const rating = ratingDraft[id];
    if (!rating) return;
    await rateAppointment(id, { rating, comment: "" });
    notify("Obrigado pela avaliação!");
  };

  if (done) {
    return (
      <div className="fade-up max-w-md mx-auto text-center pt-10">
        <CalendarCheck size={40} color="var(--green)" className="mx-auto mb-4" />
        <h2 className="bb-display text-3xl mb-2" style={{ color: "var(--gold)" }}>Agendamento confirmado!</h2>
        <div className="ticket p-5 text-left mt-4">
          <div className="text-sm mb-1"><b>Serviço:</b> {done.service?.name} — {brl(done.service?.price)}</div>
          <div className="text-sm mb-1"><b>Data:</b> {fmtDatePt(done.date)} às {done.time}</div>
        </div>

        {done.depositAmount > 0 && (
          <div className="mt-4 text-left">
            <p className="text-xs mb-2" style={{ color: "var(--text-dim)" }}>
              Para garantir o horário, pague o sinal de 30% ({brl(done.depositAmount)}) via Pix:
            </p>
            <PixPayment amount={done.depositAmount} label="sinal-agendamento" />
          </div>
        )}

        <Button className="mt-6" onClick={() => { setDone(null); setStep(1); setServiceId(""); setTime(""); }}>
          Fazer outro agendamento
        </Button>
      </div>
    );
  }

  const upcoming = myAppointments
    .filter((a) => a.date >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const history = myAppointments
    .filter((a) => a.date < today)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

  return (
    <div className="fade-up max-w-xl mx-auto">
      <PageHeader eyebrow="Sua conta" title="Agendar horário" />

      <div className="flex gap-2 mb-6 text-xs">
        {["Serviço", "Data e hora", "Confirmar"].map((s, i) => (
          <div key={s} className="flex-1 text-center py-1.5 rounded"
            style={{ background: step === i + 1 ? "var(--gold)" : "var(--surface)", color: step === i + 1 ? "#1b1712" : "var(--text-dim)" }}>
            {i + 1}. {s}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {services.map((s) => (
            <button key={s.id} onClick={() => { setServiceId(s.id); setStep(2); }} className="ticket text-left p-4 hover:opacity-90">
              <div className="bb-display text-lg">{s.name}</div>
              <div className="text-sm" style={{ color: "var(--gold)" }}>{brl(s.price)}</div>
              <div className="text-xs flex items-center gap-1 mt-1" style={{ color: "var(--text-dim)" }}><Clock size={11} /> {s.duration} min</div>
            </button>
          ))}
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <Field label="Data">
            <Input type="date" min={todayISO()} value={date} onChange={(e) => { setDate(e.target.value); setTime(""); }} />
          </Field>

          {barbers.length > 0 && (
            <Field label="Barbeiro">
              <Select required value={barberId} onChange={(e) => { setBarberId(e.target.value); setTime(""); }}>
                <option value="">Selecione um barbeiro</option>
                {barbers.filter((b) => b.active !== false).map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </Select>
            </Field>
          )}

          {dayClosed ? (
            <div className="ticket p-4 flex items-center gap-2 text-sm" style={{ color: "var(--rust)", borderColor: "var(--rust)" }}>
              <Ban size={16} /> A barbearia está fechada neste dia. Escolha outra data.
            </div>
          ) : (
            <Field label="Horário disponível">
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {HOURS.map((h) => {
                  const isOccupied = occupied.includes(h);
                  return (
                    <button key={h} type="button" disabled={isOccupied} onClick={() => setTime(h)}
                      className="py-2 rounded-md text-sm disabled:opacity-30 disabled:line-through"
                      style={{
                        background: time === h ? "var(--gold)" : "var(--surface)",
                        color: time === h ? "#1b1712" : "var(--text)",
                        border: "1px solid var(--border)",
                      }}>
                      {h}
                    </button>
                  );
                })}
              </div>
            </Field>
          )}

          <div className="flex justify-between mt-2">
            <Button variant="ghost" onClick={() => setStep(1)}><ArrowLeft size={14} /> Voltar</Button>
            <Button disabled={!time || dayClosed || (barbers.length > 0 && !barberId)} onClick={() => setStep(3)}>Continuar <ArrowRight size={14} /></Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-3">
          <div className="ticket p-3 mb-2 text-sm">
            <b>{service?.name}</b> · {brl(service?.price)} · {fmtDatePt(date)} às {time}
            {barberId && ` · ${barbers.find((b) => b.id === barberId)?.name || ""}`}
          </div>
          <div className="flex justify-between mt-2">
            <Button variant="ghost" onClick={() => setStep(2)}><ArrowLeft size={14} /> Voltar</Button>
            <Button onClick={confirm}>Confirmar agendamento</Button>
          </div>
        </div>
      )}

      <div className="mt-10">
        <h3 className="bb-display text-xl mb-3" style={{ color: "var(--gold)" }}>Próximos agendamentos</h3>
        {upcoming.length === 0 ? (
          <EmptyState text="Você não tem agendamentos futuros." />
        ) : (
          <div className="flex flex-col gap-2">
            {upcoming.map((a) => {
              const s = services.find((sv) => sv.id === a.serviceId);
              return (
                <div key={a.id} className="ticket flex items-center justify-between px-4 py-3">
                  <div>
                    <div className="text-sm font-medium">{s?.name || "Serviço"} — {brl(s?.price)}</div>
                    <div className="text-xs flex items-center gap-2 mt-0.5" style={{ color: "var(--text-dim)" }}>
                      <span>{fmtDatePt(a.date)} às {a.time}</span>
                      {a.depositAmount > 0 && (
                        a.depositPaid ? (
                          <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: "#3f8f5f22", color: "var(--green)" }}>Sinal pago</span>
                        ) : (
                          <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: "#a6402f22", color: "var(--rust)" }}>Sinal pendente</span>
                        )
                      )}
                    </div>
                  </div>
                  <button
                    onClick={async () => { await cancelAppointment(a.id); notify("Agendamento cancelado"); }}
                    className="p-2 rounded hover:opacity-70" style={{ color: "var(--rust)" }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-10">
        <h3 className="bb-display text-xl mb-3" style={{ color: "var(--gold)" }}>Histórico de cortes</h3>
        {history.length === 0 ? (
          <EmptyState text="Você ainda não tem cortes anteriores." />
        ) : (
          <div className="flex flex-col gap-2">
            {history.map((a) => {
              const s = services.find((sv) => sv.id === a.serviceId);
              return (
                <div key={a.id} className="ticket flex items-center justify-between px-4 py-3">
                  <div>
                    <div className="text-sm font-medium">{s?.name || "Serviço"} — {brl(s?.price)}</div>
                    <div className="text-xs" style={{ color: "var(--text-dim)" }}>{fmtDatePt(a.date)} às {a.time}</div>
                  </div>
                  {a.rating ? (
                    <StarRating value={a.rating} readOnly size={16} />
                  ) : (
                    <div className="flex items-center gap-2">
                      <StarRating value={ratingDraft[a.id] || 0} onChange={(n) => setRatingDraft({ ...ratingDraft, [a.id]: n })} size={16} />
                      <button
                        onClick={() => submitRating(a.id)}
                        disabled={!ratingDraft[a.id]}
                        className="text-xs px-2 py-1 rounded disabled:opacity-30"
                        style={{ background: "var(--gold)", color: "#1b1712" }}
                      >
                        Avaliar
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
