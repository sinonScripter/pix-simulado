export type Pagamento = { idempotencyKey: string; chave: string; centavos: number };
export type Comprovante = Pagamento & {
  id: string;
  e2eId: string;
  criadoEm: string;
};

export class SaldoInsuficiente extends Error {}
export class FalhaDeRede extends Error {}

export function paraCentavos(texto: string): number | null {
  const limpo = texto.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(limpo)) return null;
  const centavos = Math.round(Number(limpo) * 100);
  return centavos > 0 ? centavos : null;
}

export const formatar = (centavos: number) =>
  `R$ ${(centavos / 100).toFixed(2).replace('.', ',')}`;

export const novaChaveIdempotencia = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

export function novoE2eId(sequencia: number, agora = new Date()): string {
  const carimbo = [
    agora.getUTCFullYear(),
    String(agora.getUTCMonth() + 1).padStart(2, '0'),
    String(agora.getUTCDate()).padStart(2, '0'),
    String(agora.getUTCHours()).padStart(2, '0'),
    String(agora.getUTCMinutes()).padStart(2, '0'),
  ].join('');
  return `E00000000${carimbo}${String(sequencia).padStart(6, '0')}`;
}

export function formatarDataHora(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  const dia = `${pad(data.getDate())}/${pad(data.getMonth() + 1)}/${data.getFullYear()}`;
  const hora = `${pad(data.getHours())}:${pad(data.getMinutes())}:${pad(data.getSeconds())}`;
  return `${dia} às ${hora}`;
}

export function gerarTextoComprovante(comprovante: Comprovante): string {
  return [
    '==============================',
    '   COMPROVANTE DE PIX (DEMO)  ',
    '==============================',
    `Status:          Concluído`,
    `Valor:           ${formatar(comprovante.centavos)}`,
    `Data/Hora:       ${formatarDataHora(comprovante.criadoEm)}`,
    '------------------------------',
    `Origem:          Conta Simulada`,
    `Destinatário:    ${comprovante.chave}`,
    '------------------------------',
    `Comprovante:     ${comprovante.id}`,
    `ID End-to-End:   ${comprovante.e2eId}`,
    `Idempotência:    ${comprovante.idempotencyKey}`,
    '==============================',
    'Simulação de estudo • Sem valor fiscal',
  ].join('\n');
}
