import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StatusBar as RNStatusBar,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { criarApiFake } from '../data/apiFake';
import {
  Comprovante,
  formatar,
  formatarDataHora,
  gerarTextoComprovante,
  novaChaveIdempotencia,
  Pagamento,
  paraCentavos,
} from '../domain/pix';
import {
  Botao,
  CartaoLeonardoSaldo,
  ComprovanteTicket,
  FundoFintech,
  IndicadorEtapas,
  LinhaDetalhe,
  LogoPix,
} from './components';
import { cores } from './theme';

const api = criarApiFake();

const CHAVES_SUGERIDAS = ['ana@pix.com', '(11) 99999-0000', 'cafe@loja.br'];
const VALORES_RAPIDOS = [1000, 2500, 5000, 10000];

export function PixScreen() {
  const [chave, setChave] = useState('');
  const [valor, setValor] = useState('');
  const [pendente, setPendente] = useState<Pagamento | null>(null);
  const [comprovante, setComprovante] = useState<Comprovante | null>(null);
  const [comprovanteModal, setComprovanteModal] = useState<Comprovante | null>(null);
  const [mostrarTextoRecibo, setMostrarTextoRecibo] = useState(false);
  const [historico, setHistorico] = useState<Comprovante[]>([]);
  const [erro, setErro] = useState('');
  const [timeout, setTimeoutLigado] = useState(false);
  const [saldoOculto, setSaldoOculto] = useState(false);
  const [campoFocado, setCampoFocado] = useState<'chave' | 'valor' | null>(null);
  const [enviandoEstado, setEnviandoEstado] = useState(false);
  const enviando = useRef(false);

  const etapaAtual: 1 | 2 | 3 = comprovante ? 3 : pendente ? 2 : 1;

  function somarValorRapido(incrementoCentavos: number) {
    const atual = paraCentavos(valor) ?? 0;
    const total = atual + incrementoCentavos;
    setValor((total / 100).toFixed(2).replace('.', ','));
    if (erro) setErro('');
  }

  function revisar() {
    const centavos = paraCentavos(valor);
    if (!chave.trim() || !centavos) return setErro('Informe a chave e um valor válido.');
    setErro('');
    setPendente({ idempotencyKey: novaChaveIdempotencia(), chave: chave.trim(), centavos });
  }

  async function confirmar() {
    if (!pendente || enviando.current) return;
    enviando.current = true;
    setEnviandoEstado(true);
    if (timeout) {
      api.simularTimeout();
      setTimeoutLigado(false);
    }
    try {
      const recibo = await api.pagar(pendente);
      setComprovante(recibo);
      setHistorico((anterior) => [recibo, ...anterior.filter((item) => item.id !== recibo.id)]);
      setErro('');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado.');
    } finally {
      enviando.current = false;
      setEnviandoEstado(false);
    }
  }

  function reiniciar() {
    setChave('');
    setValor('');
    setPendente(null);
    setComprovante(null);
    setMostrarTextoRecibo(false);
    setErro('');
    setTimeoutLigado(false);
  }

  async function compartilharComprovante(recibo: Comprovante) {
    try {
      await Share.share({
        title: `Comprovante Pix ${recibo.id}`,
        message: gerarTextoComprovante(recibo),
      });
    } catch {
      setErro('Não foi possível abrir o compartilhamento.');
    }
  }

  return (
    <FundoFintech>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={s.conteudo}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={s.topo}>
            <View style={s.marca}>
              <LogoPix />
              <View>
                <Text style={s.marcaTitulo}>Leonardo Bank</Text>
                <Text style={s.marcaSubtitulo}>Pix Transfer</Text>
              </View>
            </View>
            <View style={s.badgeEstudo}>
              <View style={s.badgePonto} />
              <Text style={s.badgeTexto}>PLATINUM</Text>
            </View>
          </View>

          <CartaoLeonardoSaldo
            saldoFormatado={formatar(api.saldo())}
            saldoOculto={saldoOculto}
            onAlternarOculto={() => setSaldoOculto((v) => !v)}
          />

          <IndicadorEtapas etapaAtual={etapaAtual} />

          <View style={s.card}>
            {comprovante ? (
              <View style={s.bloco}>
                <ComprovanteTicket comprovante={comprovante} />

                {mostrarTextoRecibo ? (
                  <View style={s.textoReciboCaixa}>
                    <Text selectable style={s.textoRecibo}>
                      {gerarTextoComprovante(comprovante)}
                    </Text>
                  </View>
                ) : null}

                <View style={s.acoesEmpilhadas}>
                  <Botao
                    texto="Compartilhar comprovante"
                    onPress={() => compartilharComprovante(comprovante)}
                  />
                  <Botao
                    texto={mostrarTextoRecibo ? 'Ocultar versão em texto' : 'Gerar versão em texto'}
                    onPress={() => setMostrarTextoRecibo((v) => !v)}
                    variante="secundario"
                  />
                  <Botao texto="Fazer outro Pix" onPress={reiniciar} variante="fantasma" />
                </View>
              </View>
            ) : pendente ? (
              <View style={s.bloco}>
                <View style={s.revisaoResumo}>
                  <Text style={s.revisaoSubtitulo}>Você está enviando</Text>
                  <Text style={s.valorDestaque}>{formatar(pendente.centavos)}</Text>
                  <View style={s.destinoPill}>
                    <Text style={s.destinoPillTexto}>Para {pendente.chave}</Text>
                  </View>
                </View>

                <View style={s.reciboCaixa}>
                  <LinhaDetalhe
                    rotulo="Chave de idempotência"
                    valor={pendente.idempotencyKey}
                    monoespacado
                  />
                </View>

                <View style={s.switchCard}>
                  <View style={s.switchTextos}>
                    <Text style={s.switchTitulo}>Simular timeout na rede</Text>
                    <Text style={s.switchDescricao}>
                      O servidor processa o Pix, mas a resposta falha para testar reenvio seguro.
                    </Text>
                  </View>
                  <Switch
                    value={timeout}
                    onValueChange={setTimeoutLigado}
                    trackColor={{ false: cores.borda, true: cores.primaria }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <View style={s.acoesEmpilhadas}>
                  <Botao
                    texto={enviandoEstado ? 'Enviando Pix...' : 'Confirmar Pix'}
                    onPress={confirmar}
                    desabilitado={enviandoEstado}
                  />
                  <Botao
                    texto="Voltar e editar"
                    onPress={reiniciar}
                    variante="fantasma"
                    desabilitado={enviandoEstado}
                  />
                </View>
              </View>
            ) : (
              <View style={s.bloco}>
                <View style={s.campoGrupo}>
                  <View style={s.labelLinha}>
                    <Text style={s.label}>Chave Pix</Text>
                    {chave.length > 0 ? (
                      <Pressable onPress={() => setChave('')}>
                        <Text style={s.limparTexto}>Limpar</Text>
                      </Pressable>
                    ) : null}
                  </View>
                  <TextInput
                    style={[s.campo, campoFocado === 'chave' && s.campoFocado]}
                    placeholder="E-mail, telefone ou CPF"
                    placeholderTextColor={cores.textoSuave}
                    value={chave}
                    onChangeText={(texto) => {
                      setChave(texto);
                      if (erro) setErro('');
                    }}
                    onFocus={() => setCampoFocado('chave')}
                    onBlur={() => setCampoFocado(null)}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <View style={s.chipsLinha}>
                    {CHAVES_SUGERIDAS.map((sugestao) => (
                      <Pressable
                        key={sugestao}
                        onPress={() => {
                          setChave(sugestao);
                          if (erro) setErro('');
                        }}
                        style={({ pressed }) => [
                          s.chip,
                          chave === sugestao && s.chipAtivo,
                          pressed && s.chipPressionado,
                        ]}
                      >
                        <Text style={[s.chipTexto, chave === sugestao && s.chipTextoAtivo]}>
                          {sugestao}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <View style={s.campoGrupo}>
                  <Text style={s.label}>Valor da transferência</Text>
                  <View style={[s.valorCaixa, campoFocado === 'valor' && s.campoFocado]}>
                    <Text style={s.valorPrefixo}>R$</Text>
                    <TextInput
                      style={s.valorInput}
                      placeholder="0,00"
                      placeholderTextColor={cores.textoSuave}
                      value={valor}
                      onChangeText={(texto) => {
                        setValor(texto);
                        if (erro) setErro('');
                      }}
                      onFocus={() => setCampoFocado('valor')}
                      onBlur={() => setCampoFocado(null)}
                      keyboardType="decimal-pad"
                    />
                  </View>
                  <View style={s.chipsLinha}>
                    {VALORES_RAPIDOS.map((centavos) => (
                      <Pressable
                        key={centavos}
                        onPress={() => somarValorRapido(centavos)}
                        style={({ pressed }) => [s.chip, pressed && s.chipPressionado]}
                      >
                        <Text style={s.chipTexto}>+ {formatar(centavos).replace(',00', '')}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <Botao texto="Revisar Pix" onPress={revisar} />
              </View>
            )}

            {erro ? (
              <View style={s.erroBanner}>
                <Text style={s.erroIcone}>!</Text>
                <Text style={s.erroTexto}>{erro}</Text>
              </View>
            ) : null}
          </View>

          {historico.length > 0 ? (
            <View style={s.historicoCard}>
              <View style={s.historicoCabecalho}>
                <Text style={s.historicoTitulo}>ATIVIDADE RECENTE</Text>
                <Text style={s.historicoDica}>Toque para recibo</Text>
              </View>
              {historico.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => setComprovanteModal(item)}
                  style={({ pressed }) => [
                    s.historicoItem,
                    pressed && s.chipPressionado,
                  ]}
                >
                  <View style={s.historicoEsquerda}>
                    <Text style={s.historicoChave} numberOfLines={1}>
                      {item.chave}
                    </Text>
                    <Text style={s.historicoId}>
                      {item.id} • {formatarDataHora(item.criadoEm)}
                    </Text>
                  </View>
                  <View style={s.historicoDireita}>
                    <Text style={s.historicoValor}>- {formatar(item.centavos)}</Text>
                    <Text style={s.historicoAcao}>Recibo →</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={Boolean(comprovanteModal)}
        transparent
        animationType="slide"
        onRequestClose={() => setComprovanteModal(null)}
      >
        <View style={s.modalFundo}>
          <View style={s.modalCard}>
            {comprovanteModal ? (
              <>
                <ComprovanteTicket comprovante={comprovanteModal} corRecorte={cores.fundoCard} />
                <View style={s.acoesEmpilhadas}>
                  <Botao
                    texto="Compartilhar comprovante"
                    onPress={() => compartilharComprovante(comprovanteModal)}
                  />
                  <Botao
                    texto="Fechar"
                    onPress={() => setComprovanteModal(null)}
                    variante="fantasma"
                  />
                </View>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </FundoFintech>
  );
}

const s = StyleSheet.create({
  flex: {
    flex: 1,
  },
  conteudo: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? 24) + 16 : 20,
    paddingBottom: 36,
    gap: 18,
  },

  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  marca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  marcaTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: cores.texto,
  },
  marcaSubtitulo: {
    fontSize: 12,
    color: cores.textoSecundario,
  },
  badgeEstudo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: cores.fundoCard,
    borderWidth: 1,
    borderColor: cores.borda,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgePonto: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: cores.primaria,
  },
  badgeTexto: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: cores.destaqueTexto,
  },

  card: {
    backgroundColor: cores.fundoCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 20,
    gap: 16,
    shadowColor: cores.sombra,
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  bloco: {
    gap: 18,
  },

  campoGrupo: {
    gap: 8,
  },
  labelLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: cores.textoSecundario,
  },
  limparTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: cores.destaqueTexto,
  },
  campo: {
    backgroundColor: cores.fundoInput,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: cores.texto,
  },
  campoFocado: {
    borderColor: cores.bordaFoco,
  },

  valorCaixa: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: cores.fundoInput,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 14,
    paddingHorizontal: 14,
    gap: 8,
  },
  valorPrefixo: {
    fontSize: 18,
    fontWeight: '700',
    color: cores.destaqueTexto,
  },
  valorInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 22,
    fontWeight: '700',
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },

  chipsLinha: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 2,
  },
  chip: {
    backgroundColor: cores.fundoChip,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipAtivo: {
    borderColor: cores.primaria,
    backgroundColor: cores.fundoCardElevado,
  },
  chipPressionado: {
    opacity: 0.75,
  },
  chipTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: cores.textoSecundario,
  },
  chipTextoAtivo: {
    color: cores.destaqueTexto,
  },

  revisaoResumo: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  revisaoSubtitulo: {
    fontSize: 13,
    color: cores.textoSecundario,
  },
  valorDestaque: {
    fontSize: 34,
    fontWeight: '800',
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
  destinoPill: {
    backgroundColor: cores.fundoChip,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  destinoPillTexto: {
    fontSize: 13,
    fontWeight: '600',
    color: cores.destaqueTexto,
  },

  switchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: cores.fundoCardElevado,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 16,
    padding: 14,
  },
  switchTextos: {
    flex: 1,
    gap: 3,
  },
  switchTitulo: {
    fontSize: 14,
    fontWeight: '600',
    color: cores.texto,
  },
  switchDescricao: {
    fontSize: 12,
    lineHeight: 16,
    color: cores.textoSecundario,
  },

  acoesEmpilhadas: {
    gap: 10,
  },

  textoReciboCaixa: {
    backgroundColor: cores.fundoInput,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 14,
    padding: 14,
  },
  textoRecibo: {
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: 11,
    lineHeight: 17,
    color: cores.textoSecundario,
  },

  reciboCaixa: {
    backgroundColor: cores.fundoInput,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: cores.borda,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },

  erroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: cores.fundoErro,
    borderWidth: 1,
    borderColor: cores.bordaErro,
    borderRadius: 12,
    padding: 12,
  },
  erroIcone: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: cores.bordaErro,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '800',
    fontSize: 13,
    overflow: 'hidden',
  },
  erroTexto: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: cores.textoErro,
    lineHeight: 18,
  },

  historicoCard: {
    backgroundColor: cores.fundoCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 16,
    gap: 10,
    shadowColor: cores.sombra,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  historicoCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historicoTitulo: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: cores.textoSecundario,
  },
  historicoDica: {
    fontSize: 11,
    color: cores.destaqueTexto,
  },
  historicoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
  historicoEsquerda: {
    flex: 1,
    gap: 2,
  },
  historicoChave: {
    fontSize: 14,
    fontWeight: '600',
    color: cores.texto,
  },
  historicoId: {
    fontSize: 11,
    color: cores.textoSuave,
  },
  historicoDireita: {
    alignItems: 'flex-end',
    gap: 2,
  },
  historicoValor: {
    fontSize: 14,
    fontWeight: '700',
    color: cores.textoErro,
    fontVariant: ['tabular-nums'],
  },
  historicoAcao: {
    fontSize: 11,
    fontWeight: '600',
    color: cores.destaqueTexto,
  },

  modalFundo: {
    flex: 1,
    backgroundColor: cores.backdropModal,
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: cores.fundoCard,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 18,
    gap: 16,
  },
});
