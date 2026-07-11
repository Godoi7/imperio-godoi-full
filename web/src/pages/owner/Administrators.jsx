import { useState } from "react";
import { Plus, Trash2, ShieldCheck } from "lucide-react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Field from "../../components/ui/Field";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import { useAuth } from "../../context/AuthContext";

// Administradores: mostra quem tem acesso total ao sistema, e permite
// criar novos administradores direto por aqui (sem precisar mexer no
// .env do servidor). O sistema nunca deixa remover o último admin.
export default function Administrators({ admins, createAdmin, removeAdmin, notify }) {
  const { user } = useAuth();
  const [modal, setModal] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await createAdmin(modal);
      notify("Administrador criado");
      setModal(null);
    } catch (err) {
      notify(err.message);
    }
  };

  const remove = async (id) => {
    try {
      await removeAdmin(id);
      notify("Administrador removido");
    } catch (err) {
      notify(err.message);
    }
  };

  return (
    <div className="fade-up">
      <PageHeader
        eyebrow="Acesso total"
        title="Administradores"
        action={<Button onClick={() => setModal({ name: "", email: "", password: "" })}><Plus size={15} /> Novo administrador</Button>}
      />
      <p className="text-sm mb-6" style={{ color: "var(--text-dim)" }}>
        Administradores têm acesso completo ao sistema: agenda, clientes, financeiro, clube e configurações.
      </p>

      {admins.length === 0 ? (
        <EmptyState text="Nenhum administrador encontrado." />
      ) : (
        <div className="flex flex-col gap-2">
          {admins.map((a) => (
            <div key={a.id} className="ticket flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <ShieldCheck size={16} color="var(--gold)" />
                <div>
                  <div className="text-sm font-medium">{a.name} {a.id === user?.id && <span style={{ color: "var(--text-faint)" }}>(você)</span>}</div>
                  <div className="text-xs" style={{ color: "var(--text-dim)" }}>{a.email}</div>
                </div>
              </div>
              <button onClick={() => remove(a.id)} className="p-2 rounded hover:opacity-70" style={{ color: "var(--rust)" }}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title="Novo administrador" onClose={() => setModal(null)}>
          <form onSubmit={submit} className="flex flex-col gap-3">
            <Field label="Nome">
              <Input required value={modal.name} onChange={(e) => setModal({ ...modal, name: e.target.value })} />
            </Field>
            <Field label="E-mail">
              <Input required type="email" value={modal.email} onChange={(e) => setModal({ ...modal, email: e.target.value })} />
            </Field>
            <Field label="Senha">
              <Input required type="password" minLength={6} value={modal.password} onChange={(e) => setModal({ ...modal, password: e.target.value })} />
            </Field>
            <Button className="mt-2" type="submit">Criar administrador</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
