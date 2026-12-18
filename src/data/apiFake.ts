import { Comprovante, FalhaDeRede, novoE2eId, Pagamento, SaldoInsuficiente } from '../domain/pix';

export function criarApiFake(saldoInicial = 100_000) {
  let saldo = saldoInicial;
  let perderResposta = false;
  const processados = new Map<string, Comprovante>();

  return {
    saldo: () => saldo,
    simularTimeout: () => {
      perderResposta = true;
    },
    async pagar(p: Pagamento): Promise<Comprovante> {
      let comprovante = processados.get(p.idempotencyKey);
      if (!comprovante) {
        if (p.centavos > saldo) throw new SaldoInsuficiente('Saldo insuficiente.');
        saldo -= p.centavos;
        const sequencia = processados.size + 1;
        const agora = new Date();
        comprovante = {
          ...p,
          id: `PIX-${sequencia}`,
          e2eId: novoE2eId(sequencia, agora),
          criadoEm: agora.toISOString(),
        };
        processados.set(p.idempotencyKey, comprovante);
      }
      if (perderResposta) {
        perderResposta = false;
        throw new FalhaDeRede('Sem resposta. Tente de novo: não haverá cobrança em dobro.');
      }
      return comprovante;
    },
  };
}
