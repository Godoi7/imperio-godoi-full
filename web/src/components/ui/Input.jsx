const inputStyle = {
  background: "var(--bg)",
  border: "1px solid var(--border)",
  color: "var(--text)",
};

// Campo de texto/número/data padrão de todo o sistema
export default function Input(props) {
  return (
    <input
      {...props}
      style={inputStyle}
      className={`rounded-md px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition-colors ${props.className || ""}`}
    />
  );
}
