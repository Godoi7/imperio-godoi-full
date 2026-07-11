import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MapPin, Clock, CalendarDays, ArrowRight } from "lucide-react";
import { LOGO_SRC } from "../../assets/logo";
import { api } from "../../lib/api";

// Tela inicial — cartão de visita da barbearia. Fica enxuta e
// elegante: logo, nome, apresentação, endereço/horário, e os botões
// para o cliente entrar ou criar conta. A galeria de fotos agora vive
// dentro da área do cliente (aba "Vitrine"), depois do login.
export default function Home() {
  const [info, setInfo] = useState({ address: "", hours: "", about: "" });

  useEffect(() => {
    api.get("/shop/public").then((res) => setInfo(res.info)).catch(() => {});
  }, []);

  const hasInfo = info.address || info.hours;

  return (
    <div
      className="min-h-screen bb-body px-4 py-12 flex flex-col items-center justify-center relative overflow-hidden"
      style={{ background: "var(--bg)", color: "var(--text)" }}
    >
      {/* Brilho dourado suave atrás do logo, só decorativo */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(201,161,90,0.14) 0%, transparent 70%)" }}
      />

      <div className="relative w-full max-w-sm flex flex-col items-center text-center gap-7">
        <div className="flex flex-col items-center gap-4">
          <img src={LOGO_SRC} alt="Império do Corte Godoi" className="w-24 h-24 sm:w-28 sm:h-28 object-contain" />
          <div>
            <h1 className="bb-brand text-2xl sm:text-3xl" style={{ color: "var(--gold)" }}>Império do Corte Godoi</h1>
            <div className="w-16 h-px mx-auto mt-3" style={{ background: "linear-gradient(90deg, transparent, var(--gold), transparent)" }} />
          </div>
          {info.about && (
            <p className="text-sm max-w-xs" style={{ color: "var(--text-dim)" }}>{info.about}</p>
          )}
        </div>

        {hasInfo && (
          <div className="flex flex-wrap justify-center gap-2">
            {info.address && (
              <span
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
                style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-dim)" }}
              >
                <MapPin size={12} color="var(--gold)" /> {info.address}
              </span>
            )}
            {info.hours && (
              <span
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
                style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-dim)" }}
              >
                <Clock size={12} color="var(--gold)" /> {info.hours}
              </span>
            )}
          </div>
        )}

        <div className="w-full flex flex-col gap-3 mt-2">
          <Link to="/cliente/entrar" className="w-full">
            <button
              className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-3.5 text-sm font-medium hover:opacity-90 active:scale-[0.98] transition-all"
              style={{ background: "var(--gold)", color: "#1b1712" }}
            >
              <CalendarDays size={17} /> Entrar e agendar horário
            </button>
          </Link>
          <Link
            to="/cliente/cadastro"
            className="w-full flex items-center justify-center gap-1.5 rounded-lg px-4 py-3 text-sm hover:opacity-90 transition-opacity"
            style={{ border: "1px solid var(--border)", color: "var(--text)" }}
          >
            Criar conta <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      <div className="relative mt-14">
        <Link to="/admin/entrar" className="text-xs hover:opacity-80 transition-opacity" style={{ color: "var(--text-faint)" }}>
          Acesso administrativo
        </Link>
      </div>
    </div>
  );
}
