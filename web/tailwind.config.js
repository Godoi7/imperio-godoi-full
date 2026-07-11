/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Bebas Neue'", "sans-serif"],
        brand: ["'Cinzel'", "serif"],
        body: ["'Inter'", "sans-serif"],
      },
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        border: "var(--border)",
        gold: "var(--gold)",
        "gold-dim": "var(--gold-dim)",
        rust: "var(--rust)",
        green: "var(--green)",
        text: "var(--text)",
        "text-dim": "var(--text-dim)",
        "text-faint": "var(--text-faint)",
      },
    },
  },
  plugins: [],
};
