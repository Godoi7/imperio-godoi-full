// Cabeçalho padrão de cada página: um texto pequeno acima (eyebrow),
// o título grande, e um botão de ação opcional à direita. Em telas
// pequenas, o título e o botão de ação empilham em vez de ficar lado a lado.
export default function PageHeader({ eyebrow, title, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <div className="text-xs uppercase tracking-widest mb-1" style={{ color: "var(--text-faint)" }}>
          {eyebrow}
        </div>
        <h2 className="bb-display text-3xl sm:text-4xl" style={{ color: "var(--text)" }}>
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}
