import { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Comprovante, formatar, formatarDataHora } from '../domain/pix';
import { cores } from './theme';

type VarianteBotao = 'primario' | 'secundario' | 'fantasma';

export function FundoFintech({ children }: { children: ReactNode }) {
  return (
    <View style={s.raiz}>
      <View pointerEvents="none" style={[s.orb, s.orbSuperior]} />
      <View pointerEvents="none" style={[s.orb, s.orbCentro]} />
      <View pointerEvents="none" style={[s.orb, s.orbInferior]} />
      {children}
    </View>
  );
}

export function LogoPix() {
  return (
    <View style={s.blueBox}>
      <View style={s.blueBoxMoldura}>
        <Text style={s.blueBoxTexto}>Leo</Text>
        <Text style={s.blueBoxSub}>Bank</Text>
      </View>
    </View>
  );
}

export function CartaoLeonardoSaldo({
  saldoFormatado,
  saldoOculto,
  onAlternarOculto,
}: {
  saldoFormatado: string;
  saldoOculto: boolean;
  onAlternarOculto: () => void;
}) {
  return (
    <View style={s.cartao}>
      <View pointerEvents="none" style={s.cartaoReflexoSuperior} />
      <View pointerEvents="none" style={s.cartaoReflexoInferior} />
      <View style={s.cartaoMoldura}>
        <View style={s.cartaoTopo}>
          <View>
            <Text style={s.cartaoMarca}>LEONARDO BANK</Text>
            <Text style={s.cartaoCategoria}>PIX TRANSFER</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={onAlternarOculto}
            style={s.cartaoOlhoBotao}
          >
            <Text style={s.cartaoOlhoTexto}>{saldoOculto ? 'Mostrar' : 'Ocultar'}</Text>
          </Pressable>
        </View>

        <View style={s.cartaoMeio}>
          <View style={s.chipEmv}>
            <View style={s.chipLinhaHorizontal} />
            <View style={s.chipLinhaVertical} />
            <View style={s.chipMiolo} />
          </View>
          <View style={s.cartaoSaldoBloco}>
            <Text style={s.cartaoSaldoRotulo}>SALDO DISPONÍVEL</Text>
            <Text style={s.cartaoSaldoValor}>
              {saldoOculto ? 'R$ •••••' : saldoFormatado}
            </Text>
          </View>
        </View>

        <View style={s.cartaoRodape}>
          <Text style={s.cartaoNumero}>•••• •••••• •1001</Text>
          <Text style={s.cartaoMembro}>BANK SINCE 2026</Text>
        </View>
      </View>
    </View>
  );
}

export function IndicadorEtapas({ etapaAtual }: { etapaAtual: 1 | 2 | 3 }) {
  const etapas = [
    { numero: 1, label: 'Dados' },
    { numero: 2, label: 'Revisão' },
    { numero: 3, label: 'Recibo' },
  ] as const;

  return (
    <View style={s.etapasContainer}>
      {etapas.map((etapa, indice) => {
        const ativa = etapa.numero === etapaAtual;
        const concluida = etapa.numero < etapaAtual;
        return (
          <View key={etapa.numero} style={s.etapaItem}>
            <View
              style={[
                s.etapaBolinha,
                concluida && s.etapaBolinhaConcluida,
                ativa && s.etapaBolinhaAtiva,
              ]}
            >
              <Text
                style={[
                  s.etapaNumero,
                  ativa && s.etapaNumeroAtiva,
                  concluida && s.etapaNumeroConcluida,
                ]}
              >
                {concluida ? '✓' : etapa.numero}
              </Text>
            </View>
            <Text
              style={[
                s.etapaLabel,
                ativa && s.etapaLabelAtiva,
                concluida && s.etapaLabelConcluida,
              ]}
            >
              {etapa.label}
            </Text>
            {indice < etapas.length - 1 ? (
              <View style={[s.etapaLinha, concluida && s.etapaLinhaConcluida]} />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

export function Botao({
  texto,
  onPress,
  variante = 'primario',
  desabilitado = false,
}: {
  texto: string;
  onPress: () => void;
  variante?: VarianteBotao;
  desabilitado?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={desabilitado}
      onPress={onPress}
      style={({ pressed }) => [
        s.botaoBase,
        variante === 'primario' && s.botaoPrimario,
        variante === 'secundario' && s.botaoSecundario,
        variante === 'fantasma' && s.botaoFantasma,
        pressed && !desabilitado && s.botaoPressionado,
        desabilitado && s.botaoDesabilitado,
      ]}
    >
      <Text
        style={[
          s.botaoTextoBase,
          variante === 'primario' && s.botaoTextoPrimario,
          variante === 'secundario' && s.botaoTextoSecundario,
          variante === 'fantasma' && s.botaoTextoFantasma,
        ]}
      >
        {texto}
      </Text>
    </Pressable>
  );
}

export function LinhaDetalhe({
  rotulo,
  valor,
  monoespacado = false,
}: {
  rotulo: string;
  valor: string;
  monoespacado?: boolean;
}) {
  return (
    <View style={s.detalheLinha}>
      <Text style={s.detalheRotulo}>{rotulo}</Text>
      <Text
        selectable
        numberOfLines={1}
        ellipsizeMode="middle"
        style={[s.detalheValor, monoespacado && s.detalheMono]}
      >
        {valor}
      </Text>
    </View>
  );
}

export function ComprovanteTicket({
  comprovante,
  corRecorte = cores.fundoCard,
}: {
  comprovante: Comprovante;
  corRecorte?: string;
}) {
  return (
    <View style={s.ticket}>
      <View style={s.ticketFaixa} />

      <View style={s.ticketCabecalho}>
        <View style={s.ticketIcone}>
          <Text style={s.ticketIconeTexto}>✓</Text>
        </View>
        <View style={s.ticketPill}>
          <Text style={s.ticketPillTexto}>LEONARDO BANK • PIX</Text>
        </View>
        <Text style={s.ticketTitulo}>Transferência autorizada</Text>
        <Text style={s.ticketValor}>{formatar(comprovante.centavos)}</Text>
        <Text style={s.ticketData}>{formatarDataHora(comprovante.criadoEm)}</Text>
      </View>

      <View style={s.ticketSeparador}>
        <View style={[s.ticketRecorte, s.ticketRecorteEsquerda, { backgroundColor: corRecorte }]} />
        <View style={s.ticketPontilhado} />
        <View style={[s.ticketRecorte, s.ticketRecorteDireita, { backgroundColor: corRecorte }]} />
      </View>

      <View style={s.ticketCorpo}>
        <LinhaDetalhe rotulo="Origem" valor="Leonardo Bank Pix •••• 1001" />
        <View style={s.ticketLinhaDivisoria} />
        <LinhaDetalhe rotulo="Destinatário" valor={comprovante.chave} />
        <View style={s.ticketLinhaDivisoria} />
        <LinhaDetalhe rotulo="Comprovante" valor={comprovante.id} monoespacado />
        <View style={s.ticketLinhaDivisoria} />
        <LinhaDetalhe rotulo="ID End-to-End" valor={comprovante.e2eId} monoespacado />
        <View style={s.ticketLinhaDivisoria} />
        <LinhaDetalhe rotulo="Idempotência" valor={comprovante.idempotencyKey} monoespacado />
      </View>

      <View style={s.ticketRodape}>
        <Text style={s.ticketRodapeTexto}>Documento simulado para estudo • Sem valor fiscal</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  raiz: {
    flex: 1,
    backgroundColor: cores.fundo,
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  orbSuperior: {
    width: 320,
    height: 320,
    top: -120,
    right: -90,
    backgroundColor: cores.brilhoSuperior,
  },
  orbCentro: {
    width: 240,
    height: 240,
    top: '35%',
    left: -100,
    backgroundColor: cores.brilhoCentro,
  },
  orbInferior: {
    width: 280,
    height: 280,
    bottom: -90,
    left: -90,
    backgroundColor: cores.brilhoInferior,
  },

  blueBox: {
    width: 42,
    height: 42,
    borderRadius: 6,
    backgroundColor: cores.revolutAzul,
    padding: 3,
    shadowColor: cores.sombra,
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  blueBoxMoldura: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blueBoxTexto: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.6,
    color: '#FFFFFF',
    lineHeight: 10,
  },
  blueBoxSub: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
    color: cores.revolutAzulClaro,
    lineHeight: 9,
  },

  cartao: {
    backgroundColor: cores.revolutAzul,
    borderRadius: 18,
    padding: 10,
    overflow: 'hidden',
    shadowColor: cores.sombra,
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  cartaoReflexoSuperior: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    top: -90,
    right: -40,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  cartaoReflexoInferior: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    bottom: -140,
    left: -60,
    backgroundColor: 'rgba(149, 57, 242, 0.35)',
  },
  cartaoMoldura: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.26)',
    borderRadius: 12,
    padding: 14,
    gap: 16,
  },
  cartaoTopo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  cartaoMarca: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.8,
    color: '#FFFFFF',
  },
  cartaoCategoria: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.4,
    color: 'rgba(255, 255, 255, 0.78)',
    marginTop: 2,
  },
  cartaoOlhoBotao: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  cartaoOlhoTexto: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cartaoMeio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  chipEmv: {
    width: 40,
    height: 30,
    borderRadius: 6,
    backgroundColor: cores.revolutChipMetal,
    borderWidth: 1,
    borderColor: cores.revolutChipBorda,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  chipLinhaHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(25, 28, 31, 0.28)',
  },
  chipLinhaVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(25, 28, 31, 0.28)',
  },
  chipMiolo: {
    width: 16,
    height: 12,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(25, 28, 31, 0.38)',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  cartaoSaldoBloco: {
    flex: 1,
    gap: 2,
  },
  cartaoSaldoRotulo: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: 'rgba(255, 255, 255, 0.78)',
  },
  cartaoSaldoValor: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.4,
  },
  cartaoRodape: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.18)',
  },
  cartaoNumero: {
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: 12,
    letterSpacing: 1,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  cartaoMembro: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: 'rgba(255, 255, 255, 0.78)',
  },

  etapasContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  etapaItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  etapaBolinha: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: cores.fundoCard,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
    justifyContent: 'center',
  },
  etapaBolinhaAtiva: {
    backgroundColor: cores.primaria,
    borderColor: cores.primaria,
  },
  etapaBolinhaConcluida: {
    backgroundColor: cores.fundoSucesso,
    borderColor: cores.bordaSucesso,
  },
  etapaNumero: {
    fontSize: 11,
    fontWeight: '700',
    color: cores.textoSuave,
  },
  etapaNumeroAtiva: {
    color: cores.primariaTexto,
  },
  etapaNumeroConcluida: {
    color: cores.textoSucesso,
  },
  etapaLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: cores.textoSuave,
  },
  etapaLabelAtiva: {
    color: cores.texto,
  },
  etapaLabelConcluida: {
    color: cores.textoSucesso,
  },
  etapaLinha: {
    flex: 1,
    height: 1,
    backgroundColor: cores.borda,
    marginHorizontal: 6,
  },
  etapaLinhaConcluida: {
    backgroundColor: cores.bordaSucesso,
  },

  botaoBase: {
    borderRadius: 10,
    paddingVertical: 15,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoPrimario: {
    backgroundColor: cores.primaria,
  },
  botaoSecundario: {
    backgroundColor: cores.fundoCardElevado,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  botaoFantasma: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: cores.borda,
  },
  botaoPressionado: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
  botaoDesabilitado: {
    opacity: 0.55,
  },
  botaoTextoBase: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  botaoTextoPrimario: {
    color: cores.primariaTexto,
  },
  botaoTextoSecundario: {
    color: cores.texto,
  },
  botaoTextoFantasma: {
    color: cores.textoSecundario,
  },

  detalheLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  detalheRotulo: {
    fontSize: 13,
    color: cores.textoSecundario,
  },
  detalheValor: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '600',
    color: cores.texto,
    textAlign: 'right',
  },
  detalheMono: {
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: 12,
    color: cores.destaqueTexto,
  },

  ticket: {
    backgroundColor: cores.fundoInput,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: cores.borda,
    overflow: 'hidden',
  },
  ticketFaixa: {
    height: 4,
    backgroundColor: cores.revolutAzul,
  },
  ticketCabecalho: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 14,
    gap: 6,
  },
  ticketIcone: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: cores.fundoSucesso,
    borderWidth: 1.5,
    borderColor: cores.bordaSucesso,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticketIconeTexto: {
    fontSize: 22,
    fontWeight: '800',
    color: cores.textoSucesso,
  },
  ticketPill: {
    backgroundColor: cores.fundoSucesso,
    borderWidth: 1,
    borderColor: cores.bordaSucesso,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  ticketPillTexto: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: cores.textoSucesso,
  },
  ticketTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: cores.texto,
  },
  ticketValor: {
    fontSize: 32,
    fontWeight: '800',
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
  ticketData: {
    fontSize: 12,
    color: cores.textoSecundario,
  },
  ticketSeparador: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 20,
  },
  ticketRecorte: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  ticketRecorteEsquerda: {
    marginLeft: -10,
  },
  ticketRecorteDireita: {
    marginRight: -10,
  },
  ticketPontilhado: {
    flex: 1,
    borderStyle: 'dashed',
    borderTopWidth: 1,
    borderColor: cores.borda,
    marginHorizontal: 6,
  },
  ticketCorpo: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  ticketLinhaDivisoria: {
    height: 1,
    backgroundColor: cores.borda,
    opacity: 0.5,
  },
  ticketRodape: {
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    backgroundColor: cores.fundoCardElevado,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  ticketRodapeTexto: {
    fontSize: 11,
    color: cores.textoSuave,
  },
});
