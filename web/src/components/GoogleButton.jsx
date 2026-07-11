import { useEffect, useRef } from "react";

/**
 * BOTÃO "ENTRAR COM GOOGLE"
 * ------------------------------------------------------------------
 * Carrega o script oficial do Google (Google Identity Services) e
 * desenha o botão dentro desta div. Quando a pessoa confirma a conta
 * do Google, o Google devolve um "credential" (token assinado) que
 * mandamos pro nosso servidor conferir em POST /api/auth/client/google.
 *
 * Só funciona se VITE_GOOGLE_CLIENT_ID estiver configurado no
 * arquivo .env do front-end (veja o README). Sem isso, o botão não
 * aparece — o resto do login por e-mail/senha continua funcionando
 * normalmente.
 */
export default function GoogleButton({ onCredential }) {
  const divRef = useRef(null);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;

    function render() {
      if (!window.google || !divRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => onCredential(response.credential),
      });
      window.google.accounts.id.renderButton(divRef.current, {
        theme: "outline",
        size: "large",
        width: 320,
        text: "continue_with",
      });
    }

    if (window.google?.accounts?.id) {
      render();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = render;
    document.head.appendChild(script);
  }, [clientId]);

  if (!clientId) return null;

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      <div className="flex items-center gap-2 w-full">
        <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
        <span className="text-xs" style={{ color: "var(--text-faint)" }}>ou</span>
        <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
      </div>
      <div ref={divRef} className="flex justify-center w-full" />
    </div>
  );
}
