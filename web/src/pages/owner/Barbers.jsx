import { useState } from "react";
import { Plus, Pencil, Trash2, UserSquare2, Phone } from "lucide-react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Field from "../../components/ui/Field";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";

// Barbeiros: cadastro dos profissionais que atendem no salão.
// Se a lista estiver vazia, o sistema continua funcionando como uma
// agenda única (sem exigir escolha de profissional).
export default function Barbers({ barbers, saveBarber, removeBarber, notify }) {
  const [modal, setModal] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    await saveBarber(modal);
    notify(modal.id ? "Barbeiro atualizado" : "Barbeiro cadastrado");
    setModal(null);
  };

  const remove = async (id) => {
    await removeBarber(id);
    notify("Barbeiro removido");
  };

  return (
    <div className="fade-up">
      <PageHeader
        eyebrow="Equipe"
        title="Barbeiros"
        action={<Button onClick={() => setModal({ name: "", phone: "", active: true })}><Plus size={15} /> Novo barbeiro</Button>}
      />

      {barbers.length === 0 ? (
        <EmptyState text="Nenhum barbeiro cadastrado. Enquanto isso, a agenda funciona como um único profissional (o padrão)." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {barbers.map((b) => (
            <div key={b.id} className="ticket p-4 flex flex-col gap-1">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <UserSquare2 size={16} color="var(--gold)" />
                  <div className="bb-display text-xl">{b.name}</div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setModal(b)} className="p-1.5 rounded hover:opacity-70" style={{ color: "var(--text-dim)" }}><Pencil size={14} /></button>
                  <button onClick={() => remove(b.id)} className="p-1.5 rounded hover:opacity-70" style={{ color: "var(--rust)" }}><Trash2 size={14} /></button>
                </div>
              </div>
              {b.phone && <div className="text-xs flex items-center gap-1" style={{ color: "var(--text-dim)" }}><Phone size={11} /> {b.phone}</div>}
              {b.active === false && <span className="text-xs mt-1" style={{ color: "var(--rust)" }}>Inativo</span>}
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal.id ? "Editar barbeiro" : "Novo barbeiro"} onClose={() => setModal(null)}>
          <form onSubmit={submit} className="flex flex-col gap-3">
            <Field label="Nome">
              <Input required value={modal.name} onChange={(e) => setModal({ ...modal, name: e.target.value })} />
            </Field>
            <Field label="Telefone (opcional)">
              <Input value={modal.phone} onChange={(e) => setModal({ ...modal, phone: e.target.value })} placeholder="(11) 91234-5678" />
            </Field>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={modal.active !== false} onChange={(e) => setModal({ ...modal, active: e.target.checked })} />
              <span style={{ color: "var(--text-dim)" }}>Ativo (aparece para clientes escolherem)</span>
            </label>
            <Button className="mt-2" type="submit">Salvar barbeiro</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
