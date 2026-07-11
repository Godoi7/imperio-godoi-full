import { useState } from "react";
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Wallet, Plus, Trash2, Target, Pencil } from "lucide-react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Field from "../../components/ui/Field";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import { CATEGORIES, CATEGORY_COLORS } from "../../data/constants";
import { uid, brl, todayISO, fmtDatePt, monthLabel } from "../../lib/helpers";

// Financeiro (visão do Dono): receita do mês, despesas por categoria,
// lucro líquido (receita - despesas) e meta de receita, navegável mês a mês.
export default function Financial({ appointments, expenses, goals, setMonthlyGoal, persist, serviceById }) {
  const [ref, setRef] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [modal, setModal] = useState(null);
  const [goalModal, setGoalModal] = useState(null);

  const monthKey = `${ref.getFullYear()}-${String(ref.getMonth() + 1).padStart(2, "0")}`;
  const inMonth = (iso) => iso.startsWith(monthKey);

  const monthAppts = appointments.filter((a) => inMonth(a.date));
  const monthExpenses = expenses.filter((e) => inMonth(e.date));
  const revenue = monthAppts.reduce((sum, a) => sum + (serviceById(a.serviceId)?.price || 0), 0);
  const totalExpenses = monthExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const net = revenue - totalExpenses;

  const goal = (goals || []).find((g) => g.monthKey === monthKey);
  const goalProgress = goal?.amount ? Math.min(100, Math.round((revenue / goal.amount) * 100)) : 0;

  const saveGoal = async () => {
    await setMonthlyGoal(monthKey, goalModal.amount);
    setGoalModal(null);
  };

  const changeMonth = (delta) => {
    const d = new Date(ref);
    d.setMonth(d.getMonth() + delta);
    setRef(d);
  };

  const saveExpense = (data) => {
    persist.expenses([...expenses, { ...data, id: uid(), amount: Number(data.amount) }]);
    setModal(null);
  };
  const removeExpense = (id) => persist.expenses(expenses.filter((e) => e.id !== id));

  const maxBar = Math.max(revenue, totalExpenses, 1);

  return (
    <div className="fade-up">
      <PageHeader eyebrow="Controle" title="Financeiro" />

      <div className="flex items-center justify-center gap-4 mb-6">
        <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:opacity-70" style={{ border: "1px solid var(--border)" }}><ChevronLeft size={16} /></button>
        <div className="bb-display text-xl sm:text-2xl w-40 sm:w-56 text-center" style={{ color: "var(--gold)" }}>{monthLabel(ref)}</div>
        <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:opacity-70" style={{ border: "1px solid var(--border)" }}><ChevronRight size={16} /></button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="ticket p-4">
          <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-dim)" }}><TrendingUp size={13} /> Receita do mês</div>
          <div className="bb-display text-3xl mt-1" style={{ color: "var(--green)" }}>{brl(revenue)}</div>
        </div>
        <div className="ticket p-4">
          <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-dim)" }}><TrendingDown size={13} /> Despesas do mês</div>
          <div className="bb-display text-3xl mt-1" style={{ color: "var(--rust)" }}>{brl(totalExpenses)}</div>
        </div>
        <div className="ticket p-4" style={{ borderColor: net >= 0 ? "var(--green)" : "var(--rust)" }}>
          <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-dim)" }}><Wallet size={13} /> Lucro líquido</div>
          <div className="bb-display text-3xl mt-1" style={{ color: net >= 0 ? "var(--green)" : "var(--rust)" }}>{brl(net)}</div>
        </div>
      </div>

      <div className="ticket p-4 mb-8">
        <div className="flex items-end gap-6 h-24">
          <div className="flex flex-col items-center gap-1 flex-1">
            <div className="w-16 rounded-t" style={{ height: `${(revenue / maxBar) * 80 + 4}px`, background: "var(--green)" }} />
            <span className="text-[10px]" style={{ color: "var(--text-dim)" }}>Receita</span>
          </div>
          <div className="flex flex-col items-center gap-1 flex-1">
            <div className="w-16 rounded-t" style={{ height: `${(totalExpenses / maxBar) * 80 + 4}px`, background: "var(--rust)" }} />
            <span className="text-[10px]" style={{ color: "var(--text-dim)" }}>Despesas</span>
          </div>
        </div>
      </div>

      <div className="ticket p-4 mb-8">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-dim)" }}>
            <Target size={13} /> Meta de receita do mês
          </div>
          <button
            onClick={() => setGoalModal({ amount: goal?.amount || "" })}
            className="flex items-center gap-1 text-xs hover:opacity-80"
            style={{ color: "var(--gold)" }}
          >
            <Pencil size={11} /> {goal ? "Editar meta" : "Definir meta"}
          </button>
        </div>
        {goal ? (
          <>
            <div className="flex items-baseline justify-between mb-1.5">
              <span className="text-sm" style={{ color: "var(--text)" }}>{brl(revenue)} de {brl(goal.amount)}</span>
              <span className="bb-display text-lg" style={{ color: goalProgress >= 100 ? "var(--green)" : "var(--gold)" }}>{goalProgress}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full" style={{ background: "var(--surface-2)" }}>
              <div
                className="h-2.5 rounded-full transition-all"
                style={{ width: `${goalProgress}%`, background: goalProgress >= 100 ? "var(--green)" : "var(--gold)" }}
              />
            </div>
          </>
        ) : (
          <div className="text-xs" style={{ color: "var(--text-faint)" }}>Nenhuma meta definida para este mês.</div>
        )}
      </div>

      <div className="flex items-center justify-between mb-3">
        <h3 className="bb-display text-xl" style={{ color: "var(--gold)" }}>Despesas do mês</h3>
        <Button onClick={() => setModal({ description: "", amount: "", category: CATEGORIES[0], date: todayISO() })}>
          <Plus size={15} /> Nova despesa
        </Button>
      </div>

      {monthExpenses.length === 0 ? (
        <EmptyState text="Nenhuma despesa lançada neste mês." />
      ) : (
        <div className="flex flex-col gap-2">
          {monthExpenses.map((e) => (
            <div key={e.id} className="ticket flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <Badge color={CATEGORY_COLORS[e.category] || "#6b6459"}>{e.category}</Badge>
                <div>
                  <div className="text-sm">{e.description}</div>
                  <div className="text-xs" style={{ color: "var(--text-faint)" }}>{fmtDatePt(e.date)}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium" style={{ color: "var(--rust)" }}>-{brl(e.amount)}</span>
                <button onClick={() => removeExpense(e.id)} className="p-1.5 rounded hover:opacity-70" style={{ color: "var(--text-dim)" }}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title="Nova despesa" onClose={() => setModal(null)}>
          <form onSubmit={(e) => { e.preventDefault(); saveExpense(modal); }} className="flex flex-col gap-3">
            <Field label="Descrição">
              <Input required value={modal.description} onChange={(e) => setModal({ ...modal, description: e.target.value })} placeholder="Ex: Aluguel do salão" />
            </Field>
            <Field label="Valor (R$)">
              <Input required type="number" min="0" step="0.01" value={modal.amount} onChange={(e) => setModal({ ...modal, amount: e.target.value })} />
            </Field>
            <Field label="Categoria">
              <Select value={modal.category} onChange={(e) => setModal({ ...modal, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
            </Field>
            <Field label="Data">
              <Input required type="date" value={modal.date} onChange={(e) => setModal({ ...modal, date: e.target.value })} />
            </Field>
            <Button className="mt-2" type="submit">Salvar despesa</Button>
          </form>
        </Modal>
      )}

      {goalModal && (
        <Modal title={`Meta de receita — ${monthLabel(ref)}`} onClose={() => setGoalModal(null)}>
          <form onSubmit={(e) => { e.preventDefault(); saveGoal(); }} className="flex flex-col gap-3">
            <Field label="Valor da meta (R$)">
              <Input required type="number" min="0" step="0.01" value={goalModal.amount} onChange={(e) => setGoalModal({ ...goalModal, amount: e.target.value })} />
            </Field>
            <Button className="mt-2" type="submit">Salvar meta</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
