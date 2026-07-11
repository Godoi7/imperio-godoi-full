import { Star } from "lucide-react";

// Estrelas clicáveis (1 a 5). Se "value" já vier preenchido e
// "readOnly" for true, só mostra a nota, sem poder clicar.
export default function StarRating({ value = 0, onChange, readOnly = false, size = 18 }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="flex items-center gap-1">
      {stars.map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onClick={() => onChange?.(n)}
          className={readOnly ? "cursor-default" : "cursor-pointer hover:opacity-80"}
        >
          <Star
            size={size}
            fill={n <= value ? "var(--gold)" : "none"}
            color={n <= value ? "var(--gold)" : "var(--text-faint)"}
          />
        </button>
      ))}
    </div>
  );
}
