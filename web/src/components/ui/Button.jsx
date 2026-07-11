// Botão padrão. "variant" escolhe o estilo: primary (dourado),
// ghost (contorno) ou danger (vermelho, para ações de excluir)
export default function Button({ variant = "primary", className = "", ...props }) {
  const styles = {
    primary: { background: "var(--gold)", color: "#1b1712" },
    ghost: { background: "transparent", color: "var(--text)", border: "1px solid var(--border)" },
    danger: { background: "transparent", color: "var(--rust)", border: "1px solid var(--rust)" },
  };
  return (
    <button
      {...props}
      style={styles[variant]}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium hover:opacity-85 active:scale-[0.98] transition-all disabled:opacity-40 ${className}`}
    />
  );
}
