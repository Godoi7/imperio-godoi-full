import { useState } from "react";
import { Copy, Check, Plus, MessageCircle, Trash2, Ban, X, UserSquare2 } from "lucide-react";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import AppointmentModal from "./AppointmentModal";
import { uid, brl, todayISO, fmtDatePt, waLink, weekdayShort } from "../../lib/helpers";

// Agenda (visão do Dono): vê e gerencia os agendamentos de TODOS os
// clientes, de qualquer dia. Também bloqueia dias/horários (folgas) e
// gera o link público de agendamento.
export default function Agenda({ appointments, clients, services, barbers, blockedSlots, persist, blockSlot, unblockSlot, confirmDeposit, serviceById, clientById, notify }) {
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [modal, setModal] = useState(null);
  const [blockModal, setBlockModal] = useState(null);
  const [copied, setCopied] = useState(false);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(selectedDate + "T00:00:00");
    d.setDate(d.getDate() - 3 + i);
    return d.toISOString().slice(0, 10);
  });

  const dayAppointments = appointments
    .filter((a) => a.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));

  const dayBlocks = blockedSlots.filter((b) => b.date === selectedDate);
  const isDayClosed = dayBlocks.some((b) => !b.time);

  // Quando há barbeiros cadastrados, separa os agendamentos do dia em
  // uma seção por barbeiro (mais fácil ver quem corta cada cliente).
  // Sem barbeiros cadastrados, mantém a lista única de sempre.
  const groupedByBarber =
    barbers.length > 0
      ? [
          ...barbers.map((b) => ({
            barber: b,
            items: dayAppointments.filter((a) => a.barberId === b.id),
          })),
          { barber: null, items: dayAppointments.filter((a) => !a.barberId) },
        ].filter((g) => g.items.length > 0)
      : null;

  const saveBlock = async (data) => {
    await blockSlot(data);
    notify(data.time ? "Horário bloqueado" : "Dia marcado como folga");
    setBlockModal(null);
  };
  const removeBlock = async (id) => {
    await unblockSlot(id);
    notify("Bloqueio removido");
  };

  const copyLink = () => {
    // Aponta para a área do cliente logado (agendamento requer login)
    const link = `${window.location.origin}/cliente/agendar`;
    navigator.clipboard?.writeText(link);
    setCopied(true);
    notify("Link de agendamento copiado");
    setTimeout(() => setCopied(false), 1800);
  };

  const removeAppt = (id) => {
    persist.appointments(appointments.filter((a) => a.id !== id));
    notify("Agendamento removido");
  };

  const saveAppt = (data) => {
    // Se for cliente novo, mandamos os dados dele junto no mesmo
    // agendamento — o servidor cria (ou reaproveita) o cadastro e já
    // vincula ao agendamento numa única operação.
    const appt = data.newClientMode
      ? {
          id: uid(),
          serviceId: data.serviceId,
          date: data.date,
          time: data.time,
          barberId: data.barberId || null,
          status: "agendado",
          newClient: { name: data.newName, phone: data.newPhone, email: data.newEmail },
        }
      : {
          id: uid(),
          clientId: data.clientId,
          serviceId: data.serviceId,
          date: data.date,
          time: data.time,
          barberId: data.barberId || null,
          status: "agendado",
        };
    persist.appointments([...appointments, appt]);
    notify("Agendamento criado");
    setModal(null);
  };

  return (
    <div className="fade-up">
      <PageHeader
        eyebrow="Compromissos"
        title="Agenda"
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={copyLink}>{copied ? <Check size={14} /> : <Copy size={14} />} Link de agendamento</Button>
            <Button variant="ghost" onClick={() => setBlockModal({ date: selectedDate, wholeDay: true, time: "09:00", reason: "" })}>
              <Ban size={14} /> Bloquear
            </Button>
            <Button onClick={() => setModal({ date: selectedDate, time: "09:00", serviceId: services[0]?.id || "", clientId: clients[0]?.id || "", newClientMode: clients.length === 0 })}>
              <Plus size={15} /> Novo agendamento
            </Button>
          </div>
        }
      />

      <div className="flex gap-2 mb-6">
        {days.map((d) => {
          const active = d === selectedDate;
          const count = appointments.filter((a) => a.date === d).length;
          const closed = blockedSlots.some((b) => b.date === d && !b.time);
          return (
            <button key={d} onClick={() => setSelectedDate(d)}
              className="flex-1 rounded-lg py-2.5 flex flex-col items-center transition-colors"
              style={{
                background: active ? "var(--gold)" : "var(--surface)",
                color: active ? "#1b1712" : closed ? "var(--rust)" : "var(--text)",
                border: `1px solid ${closed && !active ? "var(--rust)" : "var(--border)"}`,
              }}>
              <span className="text-[10px] uppercase" style={{ opacity: 0.75 }}>{weekdayShort(d)}</span>
              <span className="bb-display text-lg">{d.slice(8, 10)}</span>
              {closed ? (
                <span className="text-[10px]" style={{ opacity: 0.85 }}>fechado</span>
              ) : count > 0 ? (
                <span className="text-[10px]" style={{ opacity: 0.75 }}>{count} marcado{count > 1 ? "s" : ""}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="text-sm mb-3" style={{ color: "var(--text-dim)" }}>{fmtDatePt(selectedDate)}</div>

      {isDayClosed && (
        <div className="ticket p-3 mb-3 flex items-center gap-2 text-sm" style={{ borderColor: "var(--rust)", color: "var(--rust)" }}>
          <Ban size={15} /> Este dia está marcado como folga — ninguém pode agendar.
        </div>
      )}
      {dayBlocks.length > 0 && (
        <div className="flex flex-col gap-2 mb-4">
          {dayBlocks.map((b) => (
            <div key={b.id} className="ticket flex items-center justify-between px-4 py-2 text-xs" style={{ color: "var(--text-dim)" }}>
              <span>{b.time ? `Horário ${b.time} bloqueado` : "Dia inteiro fechado"}{b.reason ? ` — ${b.reason}` : ""}</span>
              <button onClick={() => removeBlock(b.id)} className="p-1 rounded hover:opacity-70" style={{ color: "var(--rust)" }}><X size={13} /></button>
            </div>
          ))}
        </div>
      )}

      {dayAppointments.length === 0 ? (
        <EmptyState text="Nenhum agendamento para este dia." />
      ) : groupedByBarber ? (
        <div className="flex flex-col gap-6">
          {groupedByBarber.map((group) => (
            <div key={group.barber?.id || "sem-barbeiro"}>
              <h3 className="text-sm font-medium mb-2 flex items-center gap-1.5" style={{ color: "var(--gold)" }}>
                <UserSquare2 size={14} /> {group.barber?.name || "Sem barbeiro definido"}
                <span className="text-xs" style={{ color: "var(--text-faint)" }}>({group.items.length})</span>
              </h3>
              <div className="flex flex-col gap-2">
                {group.items.map((a) => (
                  <AppointmentRow key={a.id} a={a} clientById={clientById} serviceById={serviceById} confirmDeposit={confirmDeposit} removeAppt={removeAppt} notify={notify} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {dayAppointments.map((a) => (
            <AppointmentRow key={a.id} a={a} clientById={clientById} serviceById={serviceById} confirmDeposit={confirmDeposit} removeAppt={removeAppt} notify={notify} />
          ))}
        </div>
      )}

      {modal && (
        <AppointmentModal modal={modal} setModal={setModal} onClose={() => setModal(null)} onSave={saveAppt} services={services} clients={clients} barbers={barbers} />
      )}

      {blockModal && (
        <Modal title="Bloquear agenda" onClose={() => setBlockModal(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveBlock({ date: blockModal.date, time: blockModal.wholeDay ? null : blockModal.time, reason: blockModal.reason });
            }}
            className="flex flex-col gap-3"
          >
            <Field label="Data">
              <Input required type="date" value={blockModal.date} onChange={(e) => setBlockModal({ ...blockModal, date: e.target.value })} />
            </Field>

            <div className="flex rounded-md overflow-hidden border" style={{ borderColor: "var(--border)" }}>
              <button type="button" onClick={() => setBlockModal({ ...blockModal, wholeDay: true })}
                className="flex-1 py-1.5 text-xs" style={{ background: blockModal.wholeDay ? "var(--surface-2)" : "transparent", color: blockModal.wholeDay ? "var(--gold)" : "var(--text-dim)" }}>
                Dia inteiro
              </button>
              <button type="button" onClick={() => setBlockModal({ ...blockModal, wholeDay: false })}
                className="flex-1 py-1.5 text-xs" style={{ background: !blockModal.wholeDay ? "var(--surface-2)" : "transparent", color: !blockModal.wholeDay ? "var(--gold)" : "var(--text-dim)" }}>
                Só um horário
              </button>
            </div>

            {!blockModal.wholeDay && (
              <Field label="Horário">
                <Input type="time" value={blockModal.time} onChange={(e) => setBlockModal({ ...blockModal, time: e.target.value })} />
              </Field>
            )}

            <Field label="Motivo (opcional)">
              <Input value={blockModal.reason} onChange={(e) => setBlockModal({ ...blockModal, reason: e.target.value })} placeholder="Ex: Feriado, viagem, consulta médica..." />
            </Field>

            <Button className="mt-2" type="submit">Confirmar bloqueio</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}

// Uma linha da lista de agendamentos — extraída à parte porque é
// usada tanto na lista simples quanto dentro de cada grupo de barbeiro.
function AppointmentRow({ a, clientById, serviceById, confirmDeposit, removeAppt, notify }) {
  const c = clientById(a.clientId);
  const s = serviceById(a.serviceId);
  return (
    <div className="ticket flex flex-wrap items-center justify-between gap-2 px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="bb-display text-lg w-14 shrink-0" style={{ color: "var(--gold)" }}>{a.time}</div>
        <div className="ticket-dash pl-3 min-w-0">
          <div className="text-sm font-medium truncate">{c?.name || "Cliente removido"}</div>
          <div className="text-xs flex items-center gap-2 flex-wrap" style={{ color: "var(--text-dim)" }}>
            <span>{s?.name || "—"} · {brl(s?.price)}</span>
            {a.depositAmount > 0 && (
              a.depositPaid ? (
                <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: "#3f8f5f22", color: "var(--green)" }}>Sinal pago</span>
              ) : (
                <button
                  onClick={async () => { await confirmDeposit(a.id); notify("Sinal confirmado"); }}
                  className="text-xs px-1.5 py-0.5 rounded-full hover:opacity-80"
                  style={{ background: "#a6402f22", color: "var(--rust)" }}
                >
                  Sinal pendente — confirmar
                </button>
              )
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {c?.phone && (
          <a href={waLink(c.phone, `Olá ${c.name}, confirmando seu horário no dia ${fmtDatePt(a.date)} às ${a.time}.`)} target="_blank" rel="noreferrer"
            className="p-2 rounded-full hover:opacity-80" style={{ background: "#3f8f5f22" }}>
            <MessageCircle size={15} color="var(--green)" />
          </a>
        )}
        <button onClick={() => removeAppt(a.id)} className="p-2 rounded hover:opacity-70" style={{ color: "var(--rust)" }}><Trash2 size={14} /></button>
      </div>
    </div>
  );
}
