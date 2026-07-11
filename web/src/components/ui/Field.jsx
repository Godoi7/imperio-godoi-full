// Envolve um campo de formulário com o texto do rótulo (label) acima
export default function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm bb-body">
      <span style={{ color: "var(--text-dim)" }}>{label}</span>
      {children}
    </label>
  );
}
