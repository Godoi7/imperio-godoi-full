import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Phone } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

// Exibida automaticamente (via ProtectedRoute) quando um cliente loga
// e ainda não tem telefone cadastrado — principalmente depois de
// entrar com o Google, que não devolve telefone nenhum. O sistema
// precisa do telefone para o WhatsApp e para os lembretes.
export default function CompletePhone() {
  const { user, loading, updatePhone } = useAuth();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (loading) return null;
  if (!user || user.role !== "client") return <Navigate to="/cliente/entrar" replace />;
  if (user.phone) return <Navigate to="/cliente" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await updatePhone(phone);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bb-body px-4" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <form onSubmit={submit} className="ticket p-6 w-full max-w-sm flex flex-col gap-3 text-center">
        <Phone size={28} color="var(--gold)" className="mx-auto" />
        <h2 className="bb-display text-2xl" style={{ color: "var(--gold)" }}>Só mais um passo</h2>
        <p className="text-sm" style={{ color: "var(--text-dim)" }}>
          Para agendar horários e falar com a barbearia pelo WhatsApp, informe seu telefone.
        </p>
        {error && <div className="text-xs px-3 py-2 rounded" style={{ background: "#a6402f22", color: "var(--rust)" }}>{error}</div>}
        <Field label="Telefone (WhatsApp)">
          <Input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(11) 91234-5678" />
        </Field>
        <Button className="mt-2" type="submit" disabled={saving}>{saving ? "Salvando…" : "Continuar"}</Button>
      </form>
    </div>
  );
}
