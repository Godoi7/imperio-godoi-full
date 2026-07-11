import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { MailCheck } from "lucide-react";

// Funciona tanto para administrador quanto para cliente — o sistema
// procura o e-mail entre todas as contas. Por segurança, sempre
// mostra a mesma mensagem de sucesso, exista ou não aquele e-mail.
export default function ForgotPassword() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPassword(email);
    } finally {
      setLoading(false);
      setSent(true);
    }
  };

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center bb-body px-4 text-center" style={{ background: "var(--bg)", color: "var(--text)" }}>
        <div className="ticket p-6 w-full max-w-sm flex flex-col items-center gap-3">
          <MailCheck size={32} color="var(--green)" />
          <h2 className="bb-display text-xl" style={{ color: "var(--gold)" }}>Verifique seu e-mail</h2>
          <p className="text-sm" style={{ color: "var(--text-dim)" }}>
            Se {email} estiver cadastrado, enviamos um link para redefinir a senha (válido por 30 minutos).
          </p>
          <Link to="/" className="text-xs mt-2" style={{ color: "var(--gold)" }}>← Voltar ao início</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bb-body px-4" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <form onSubmit={submit} className="ticket p-6 w-full max-w-sm flex flex-col gap-3">
        <h2 className="bb-display text-2xl mb-1" style={{ color: "var(--gold)" }}>Esqueci minha senha</h2>
        <p className="text-xs mb-1" style={{ color: "var(--text-dim)" }}>Informe o e-mail da sua conta (administrador ou cliente).</p>
        <Field label="E-mail">
          <Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Button className="mt-2" type="submit" disabled={loading}>{loading ? "Enviando…" : "Enviar link de redefinição"}</Button>
        <Link to="/" className="text-xs text-center mt-2" style={{ color: "var(--text-faint)" }}>← Voltar</Link>
      </form>
    </div>
  );
}
