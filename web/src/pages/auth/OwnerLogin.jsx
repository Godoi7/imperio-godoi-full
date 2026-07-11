import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

// Login exclusivo do Dono. A conta é criada automaticamente pelo
// servidor (a partir do .env) — não existe cadastro de dono pelo site.
export default function OwnerLogin() {
  const { loginOwner } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginOwner(email, password);
      navigate("/dono");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bb-body px-4" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <form onSubmit={submit} className="ticket p-6 w-full max-w-sm flex flex-col gap-3">
        <h2 className="bb-display text-2xl mb-1" style={{ color: "var(--gold)" }}>Acesso do Dono</h2>
        {error && <div className="text-xs px-3 py-2 rounded" style={{ background: "#a6402f22", color: "var(--rust)" }}>{error}</div>}
        <Field label="E-mail">
          <Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Senha">
          <Input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Button className="mt-2" type="submit" disabled={loading}>{loading ? "Entrando…" : "Entrar"}</Button>
        <Link to="/" className="text-xs text-center mt-2" style={{ color: "var(--text-faint)" }}>← Voltar</Link>
      </form>
    </div>
  );
}
