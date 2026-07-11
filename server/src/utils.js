// Cria um identificador único para qualquer registro novo
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

// Deixa só os números de um telefone (usado para não duplicar clientes)
export const onlyDigits = (phone) => (phone || "").replace(/\D/g, "");
