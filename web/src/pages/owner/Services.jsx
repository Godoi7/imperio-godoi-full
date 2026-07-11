import { useState } from "react";
import { Plus, Pencil, Trash2, Clock } from "lucide-react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Field from "../../components/ui/Field";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import { uid, brl } from "../../lib/helpers";

// Serviços: cadastro de cortes e preços (criar, editar, excluir)
export default function Services({ services, persist, notify }) {
  const [modal, setModal] = useState(null); // {id?, name, price, duration}

  const save = (data) => {
    if (data.id) {
      persist.services(services.map((s) => (s.id === data.id ? data : s)));
      notify("Serviço atualizado");
    } else {
      persist.services([...services, { ...data, id: uid() }]);
      notify("Serviço cadastrado");
    }
    setModal(null);
  };
  const remove = (id) => {
    persist.services(services.filter((s) => s.id !== id));
    notify("Serviço removido");
  };

  return (
    <div className="fade-up">
      <PageHeader
        eyebrow="Catálogo"
        title="Serviços"
        action={
          <Button onClick={() => setModal({ name: "", price: "", duration: "" })}>
            <Plus size={15} /> Novo serviço
          </Button>
        }
      />

      {services.length === 0 ? (
        <EmptyState text="Nenhum serviço cadastrado ainda." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((s) => (
            <div key={s.id} className="ticket p-4 flex flex-col gap-1">
              <div className="flex items-start justify-between">
                <div className="bb-display text-xl">{s.name}</div>
                <div className="flex gap-1">
                  <button onClick={() => setModal(s)} className="p-1.5 rounded hover:opacity-70" style={{ color: "var(--text-dim)" }}>
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => remove(s.id)} className="p-1.5 rounded hover:opacity-70" style={{ color: "var(--rust)" }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="text-lg font-semibold" style={{ color: "var(--gold)" }}>{brl(s.price)}</div>
              <div className="text-xs flex items-center gap-1" style={{ color: "var(--text-dim)" }}>
                <Clock size={12} /> {s.duration} min
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal.id ? "Editar serviço" : "Novo serviço"} onClose={() => setModal(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save({ ...modal, price: Number(modal.price), duration: Number(modal.duration) });
            }}
            className="flex flex-col gap-3"
          >
            <Field label="Nome do serviço">
              <Input required value={modal.name} onChange={(e) => setModal({ ...modal, name: e.target.value })} placeholder="Ex: Corte + Barba" />
            </Field>
            <Field label="Preço (R$)">
              <Input required type="number" min="0" step="0.01" value={modal.price} onChange={(e) => setModal({ ...modal, price: e.target.value })} />
            </Field>
            <Field label="Duração (minutos)">
              <Input required type="number" min="5" step="5" value={modal.duration} onChange={(e) => setModal({ ...modal, duration: e.target.value })} />
            </Field>
            <Button className="mt-2" type="submit">Salvar serviço</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
