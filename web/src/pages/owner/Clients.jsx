import { useState } from "react";
import { Plus, Search, Phone, Mail, MessageCircle, Pencil, Trash2 } from "lucide-react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Field from "../../components/ui/Field";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import { uid, waLink } from "../../lib/helpers";

// Clientes: cadastro, busca e lista (criar, editar, excluir)
export default function Clients({ clients, persist, appointments, referrals, notify }) {
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState("");

  const filtered = clients.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || (c.phone || "").includes(search)
  );

  const save = (data) => {
    if (data.id) {
      persist.clients(clients.map((c) => (c.id === data.id ? data : c)));
      notify("Cliente atualizado");
    } else {
      persist.clients([...clients, { ...data, id: uid() }]);
      notify("Cliente cadastrado");
    }
    setModal(null);
  };
  const remove = (id) => {
    persist.clients(clients.filter((c) => c.id !== id));
    notify("Cliente removido");
  };

  return (
    <div className="fade-up">
      <PageHeader
        eyebrow="Cadastro"
        title="Clientes"
        action={<Button onClick={() => setModal({ name: "", phone: "", email: "" })}><Plus size={15} /> Novo cliente</Button>}
      />

      <div className="mb-4 relative w-full sm:w-72">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" color="var(--text-faint)" />
        <Input placeholder="Buscar por nome ou telefone" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8 w-full" />
      </div>

      {filtered.length === 0 ? (
        <EmptyState text="Nenhum cliente encontrado." />
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((c) => {
            const visits = appointments.filter((a) => a.clientId === c.id).length;
            return (
              <div key={c.id} className="ticket flex items-center justify-between px-4 py-3">
                <div>
                  <div className="text-sm font-medium">{c.name}</div>
                  <div className="text-xs flex gap-3 mt-0.5" style={{ color: "var(--text-dim)" }}>
                    {c.phone && <span className="flex items-center gap-1"><Phone size={11} />{c.phone}</span>}
                    {c.email && <span className="flex items-center gap-1"><Mail size={11} />{c.email}</span>}
                    <span>{visits} agendamento{visits !== 1 ? "s" : ""}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {c.phone && (
                    <a href={waLink(c.phone, `Olá ${c.name}, tudo bem?`)} target="_blank" rel="noreferrer" className="p-2 rounded-full hover:opacity-80" style={{ background: "#3f8f5f22" }}>
                      <MessageCircle size={15} color="var(--green)" />
                    </a>
                  )}
                  <button onClick={() => setModal(c)} className="p-2 rounded hover:opacity-70" style={{ color: "var(--text-dim)" }}><Pencil size={14} /></button>
                  <button onClick={() => remove(c.id)} className="p-2 rounded hover:opacity-70" style={{ color: "var(--rust)" }}><Trash2 size={14} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {referrals?.some((r) => r.referredCount > 0) && (
        <div className="mt-10">
          <h3 className="bb-display text-xl mb-3" style={{ color: "var(--gold)" }}>Programa de indicação</h3>
          <div className="flex flex-col gap-2">
            {referrals
              .filter((r) => r.referredCount > 0)
              .sort((a, b) => b.referredCount - a.referredCount)
              .map((r) => (
                <div key={r.email} className="ticket flex items-center justify-between px-4 py-3">
                  <div>
                    <div className="text-sm font-medium">{r.name}</div>
                    <div className="text-xs" style={{ color: "var(--text-faint)" }}>Código: {r.referralCode}</div>
                  </div>
                  <div className="bb-display text-2xl" style={{ color: "var(--gold)" }}>
                    {r.referredCount} <span className="text-xs" style={{ color: "var(--text-dim)" }}>indicado{r.referredCount !== 1 ? "s" : ""}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {modal && (
        <Modal title={modal.id ? "Editar cliente" : "Novo cliente"} onClose={() => setModal(null)}>
          <form onSubmit={(e) => { e.preventDefault(); save(modal); }} className="flex flex-col gap-3">
            <Field label="Nome completo">
              <Input required value={modal.name} onChange={(e) => setModal({ ...modal, name: e.target.value })} />
            </Field>
            <Field label="Telefone (WhatsApp)">
              <Input required value={modal.phone} onChange={(e) => setModal({ ...modal, phone: e.target.value })} placeholder="(11) 91234-5678" />
            </Field>
            <Field label="E-mail">
              <Input type="email" value={modal.email} onChange={(e) => setModal({ ...modal, email: e.target.value })} placeholder="cliente@email.com" />
            </Field>
            <Button className="mt-2" type="submit">Salvar cliente</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
