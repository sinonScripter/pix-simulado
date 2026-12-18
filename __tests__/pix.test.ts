import { criarApiFake } from '../src/data/apiFake';
import {
  FalhaDeRede,
  gerarTextoComprovante,
  paraCentavos,
  SaldoInsuficiente,
} from '../src/domain/pix';

const pagamento = { idempotencyKey: 'abc', chave: 'a@b.com', centavos: 1000 };

test('toque duplo debita uma vez só', async () => {
  const api = criarApiFake(5000);
  const [a, b] = await Promise.all([api.pagar(pagamento), api.pagar(pagamento)]);
  expect(a.id).toBe(b.id);
  expect(api.saldo()).toBe(4000);
});

test('reenvio após timeout não debita de novo', async () => {
  const api = criarApiFake(5000);
  api.simularTimeout();
  await expect(api.pagar(pagamento)).rejects.toThrow(FalhaDeRede);
  await api.pagar(pagamento);
  expect(api.saldo()).toBe(4000);
});

test('recusa pagamento sem saldo', async () => {
  await expect(criarApiFake(10).pagar(pagamento)).rejects.toThrow(SaldoInsuficiente);
});

test('converte valores e rejeita entradas inválidas', () => {
  expect(paraCentavos('10,50')).toBe(1050);
  expect(paraCentavos('0')).toBeNull();
  expect(paraCentavos('1,234')).toBeNull();
});

test('gera comprovante completo e preserva metadados no reenvio', async () => {
  const api = criarApiFake(5000);
  const [a, b] = await Promise.all([api.pagar(pagamento), api.pagar(pagamento)]);
  expect(a.e2eId).toMatch(/^E00000000\d+000001$/);
  expect(a.e2eId).toBe(b.e2eId);
  expect(a.criadoEm).toBe(b.criadoEm);

  const texto = gerarTextoComprovante(a);
  expect(texto).toContain('COMPROVANTE DE PIX (DEMO)');
  expect(texto).toContain('R$ 10,00');
  expect(texto).toContain('a@b.com');
  expect(texto).toContain(a.id);
  expect(texto).toContain(a.e2eId);
  expect(texto).toContain(a.idempotencyKey);
});
