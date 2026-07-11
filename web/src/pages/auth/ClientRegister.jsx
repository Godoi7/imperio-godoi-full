import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import GoogleButton from "../../components/GoogleButton";

export default function ClientRegister() {
  const { registerClient, loginClientWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    name: "", phone: "", email: "", password: "",
    referralCode: searchParams.get("ref") || "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await registerClient(form);
      navigate("/cliente");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async (credential) => {
    setError("");
    try {
      await loginClientWithGoogle(credential);
      navigate("/cliente");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bb-body px-4" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <form onSubmit={submit} className="ticket p-6 w-full max-w-sm flex flex-col gap-3">
        <h2 className="bb-display text-2xl mb-1" style={{ color: "var(--gold)" }}>Criar conta</h2>
        {error && <div className="text-xs px-3 py-2 rounded" style={{ background: "#a6402f22", color: "var(--rust)" }}>{error}</div>}
        <Field label="Nome completo">
          <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label="Telefone (WhatsApp)">
          <Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="(11) 91234-5678" />
        </Field>
        <Field label="E-mail">
          <Input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Senha">
          <Input required type="password" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <Field label="Código de indicação (opcional)">
          <Input value={form.referralCode} onChange={(e) => setForm({ ...form, referralCode: e.target.value })} placeholder="Ex: JOAO4F2K" />
        </Field>
        <Button className="mt-2" type="submit" disabled={loading}>{loading ? "Criando conta…" : "Criar conta"}</Button>

        <GoogleButton onCredential={handleGoogle} />

        <div className="text-xs text-center mt-1" style={{ color: "var(--text-dim)" }}>
          Já tem conta? <Link to="/cliente/entrar" style={{ color: "var(--gold)" }}>Entrar</Link>
        </div>
        <Link to="/" className="text-xs text-center mt-2" style={{ color: "var(--text-faint)" }}>← Voltar</Link>
      </form>
    </div>
  );
}
