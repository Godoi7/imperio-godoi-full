// Converte "AAAA-MM-DD" para "DD/MM/AAAA", usado nos textos de e-mail
export function fmtDatePt(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
