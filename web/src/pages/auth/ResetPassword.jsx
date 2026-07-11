import { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

// Acessada pelo link recebido por e-mail: /redefinir-senha?token=...&email=...
export default function ResetPassword() {
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await resetPassword({ email, token, newPassword: password });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!token || !email) {
    return (
      <div className="min-h-screen flex items-center justify-center bb-body px-4 text-center" style={{ background: "var(--bg)", color: "var(--text)" }}>
        <div className="ticket p-6 max-w-sm">
          <p className="text-sm" style={{ color: "var(--rust)" }}>Link inválido. Peça um novo link de redefinição de senha.</p>
          <Link to="/esqueci-senha" className="text-xs mt-3 inline-block" style={{ color: "var(--gold)" }}>Pedir novo link</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bb-body px-4" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <form onSubmit={submit} className="ticket p-6 w-full max-w-sm flex flex-col gap-3">
        <h2 className="bb-display text-2xl mb-1" style={{ color: "var(--gold)" }}>Nova senha</h2>
        <p className="text-xs mb-1" style={{ color: "var(--text-dim)" }}>Conta: {email}</p>
        {error && <div className="text-xs px-3 py-2 rounded" style={{ background: "#a6402f22", color: "var(--rust)" }}>{error}</div>}
        <Field label="Nova senha">
          <Input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Button className="mt-2" type="submit" disabled={loading}>{loading ? "Salvando…" : "Salvar nova senha"}</Button>
      </form>
    </div>
  );
}
