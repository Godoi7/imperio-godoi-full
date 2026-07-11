// Etiqueta colorida pequena, usada para mostrar a categoria da despesa
export default function Badge({ color, children }) {
  return (
    <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: `${color}22`, color }}>
      {children}
    </span>
  );
}
