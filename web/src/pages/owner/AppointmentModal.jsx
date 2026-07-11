import Modal from "../../components/ui/Modal";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Button from "../../components/ui/Button";
import { HOURS } from "../../data/constants";
import { brl } from "../../lib/helpers";

// Formulário do "Novo agendamento" (usado pelo Dono na Agenda), aberto
// dentro de um Modal. Permite escolher um cliente já cadastrado OU criar
// um novo na hora.
export default function AppointmentModal({ modal, setModal, onClose, onSave, services, clients, barbers = [] }) {
  return (
    <Modal title="Novo agendamento" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); onSave(modal); }} className="flex flex-col gap-3">
        <Field label="Serviço">
          <Select required value={modal.serviceId} onChange={(e) => setModal({ ...modal, serviceId: e.target.value })}>
            {services.map((s) => <option key={s.id} value={s.id}>{s.name} — {brl(s.price)}</option>)}
          </Select>
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Data">
            <Input required type="date" value={modal.date} onChange={(e) => setModal({ ...modal, date: e.target.value })} />
          </Field>
          <Field label="Horário">
            <Select required value={modal.time} onChange={(e) => setModal({ ...modal, time: e.target.value })}>
              {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
            </Select>
          </Field>
        </div>

        {barbers.length > 0 && (
          <Field label="Barbeiro">
            <Select value={modal.barberId || ""} onChange={(e) => setModal({ ...modal, barberId: e.target.value })}>
              <option value="">Sem preferência</option>
              {barbers.filter((b) => b.active !== false).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </Field>
        )}

        <div className="flex rounded-md overflow-hidden border" style={{ borderColor: "var(--border)" }}>
          <button type="button" onClick={() => setModal({ ...modal, newClientMode: false })}
            className="flex-1 py-1.5 text-xs" style={{ background: !modal.newClientMode ? "var(--surface-2)" : "transparent", color: !modal.newClientMode ? "var(--gold)" : "var(--text-dim)" }}>
            Cliente existente
          </button>
          <button type="button" onClick={() => setModal({ ...modal, newClientMode: true })}
            className="flex-1 py-1.5 text-xs" style={{ background: modal.newClientMode ? "var(--surface-2)" : "transparent", color: modal.newClientMode ? "var(--gold)" : "var(--text-dim)" }}>
            Novo cliente
          </button>
        </div>

        {!modal.newClientMode ? (
          <Field label="Cliente">
            <Select required value={modal.clientId} onChange={(e) => setModal({ ...modal, clientId: e.target.value })}>
              {clients.length === 0 && <option value="">Nenhum cliente cadastrado</option>}
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
        ) : (
          <>
            <Field label="Nome do cliente">
              <Input required value={modal.newName || ""} onChange={(e) => setModal({ ...modal, newName: e.target.value })} />
            </Field>
            <Field label="Telefone">
              <Input required value={modal.newPhone || ""} onChange={(e) => setModal({ ...modal, newPhone: e.target.value })} placeholder="(11) 91234-5678" />
            </Field>
            <Field label="E-mail">
              <Input type="email" value={modal.newEmail || ""} onChange={(e) => setModal({ ...modal, newEmail: e.target.value })} />
            </Field>
          </>
        )}
        <Button className="mt-2" type="submit">Confirmar agendamento</Button>
      </form>
    </Modal>
  );
}
