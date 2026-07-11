import QRCode from "qrcode";

/**
 * PAGAMENTO VIA PIX (QR Code + "copia e cola")
 * ------------------------------------------------------------------
 * O PIX brasileiro tem um formato aberto (conhecido como "BR Code" ou
 * EMV QR Code) que qualquer sistema pode gerar sozinho, sem precisar
 * de gateway de pagamento pago — só é preciso saber a CHAVE PIX do
 * recebedor (você). É o mesmo tipo de código que aparece quando você
 * gera um "Pix Copia e Cola" no aplicativo do seu banco.
 *
 * IMPORTANTE: como não existe um gateway confirmando automaticamente
 * quando o pagamento cai, a confirmação continua sendo manual — o
 * administrador confere no aplicativo do banco e clica em "Confirmar
 * pagamento" no sistema (mesma lógica já usada no Clube de Assinatura).
 *
 * Configure no .env do servidor:
 *   PIX_KEY            (sua chave Pix: CPF, CNPJ, e-mail, telefone ou aleatória)
 *   PIX_RECEIVER_NAME  (seu nome ou o nome da barbearia, sem acentos, até 25 caracteres)
 *   PIX_CITY           (sua cidade, sem acentos, até 15 caracteres)
 */

function isPixConfigured() {
  return !!(process.env.PIX_KEY && process.env.PIX_RECEIVER_NAME && process.env.PIX_CITY);
}

// Cada "campo" do BR Code segue o formato: ID (2 dígitos) + TAMANHO (2 dígitos) + VALOR
function field(id, value) {
  const size = String(value.length).padStart(2, "0");
  return `${id}${size}${value}`;
}

// Soma de verificação exigida no final do código Pix (CRC16/CCITT-FALSE)
function crc16(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

// Remove acentos e caracteres especiais (o padrão Pix só aceita texto simples)
function simplify(text) {
  return (text || "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .trim();
}

/**
 * Monta o "Pix Copia e Cola" para um valor específico.
 * txid: identificador curto da cobrança (sem espaços, até 25 caracteres)
 */
function buildPixPayload({ amount, txid }) {
  const key = process.env.PIX_KEY;
  const name = simplify(process.env.PIX_RECEIVER_NAME).slice(0, 25) || "BARBEARIA";
  const city = simplify(process.env.PIX_CITY).slice(0, 15) || "BRASIL";
  const cleanTxid = (txid || "PAGAMENTO").replace(/[^a-zA-Z0-9]/g, "").slice(0, 25) || "PAGAMENTO";
  const value = Number(amount).toFixed(2);

  const merchantAccount =
    field("00", "BR.GOV.BCB.PIX") +
    field("01", key);

  const additionalData = field("05", cleanTxid);

  let payload =
    field("00", "01") + // Payload Format Indicator
    field("26", merchantAccount) + // Merchant Account Information (Pix)
    field("52", "0000") + // Merchant Category Code
    field("53", "986") + // Moeda: Real brasileiro
    field("54", value) + // Valor da cobrança
    field("58", "BR") + // País
    field("59", name) + // Nome do recebedor
    field("60", city) + // Cidade do recebedor
    field("62", additionalData); // Identificador da transação

  payload += "6304"; // Prefixo do campo de checksum (CRC16), tamanho fixo 04
  const checksum = crc16(payload);
  return payload + checksum;
}

/**
 * Gera o payload Pix + a imagem do QR Code (em base64, pronta para
 * usar num <img src="...">). Retorna null se o Pix não estiver
 * configurado no .env.
 */
export async function generatePix({ amount, txid }) {
  if (!isPixConfigured()) return null;
  const payload = buildPixPayload({ amount, txid });
  const qrImage = await QRCode.toDataURL(payload, { margin: 1, width: 300 });
  return { payload, qrImage, configured: true };
}

export { isPixConfigured };
