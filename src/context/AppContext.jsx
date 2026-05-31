import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { format } from 'date-fns'
import { v4 as uuidv4 } from 'uuid'

const AppContext = createContext(null)

const DEFAULT_CONFIG = {
  userName: 'Lu',
  catName: 'Miu',
  honorario: 180,
  ultimoReajuste: '2025-01-01',
  slotsPorDia: 8,
  diasAtendimento: ['seg', 'ter', 'qua', 'qui'],
  metas: {
    ape: { valor: 600000, entrada: 0.20, ano: 2031 },
    investimentoMensal: 3000,
    viagemMensal: 2000,
  },
  ipca: 5.1,
}

const DEFAULT_PATRIMONIO = {
  reservaEmergencia: 130000,
  carteiraItauDI: 54600,
  carteiraTesouroIPCA: 23400,
  carteiraAcoesBR: 13650,
  carteiraFIIs: 9100,
  carteiraStocksEUA: 13650,
  carteiraREITs: 9100,
  carteiraBitcoin: 6500,
}

const DEFAULT_DESPESAS_FIXAS_CONSULTORIO = {
  aluguel: 1750,
  condominio: 700,
  energia: 80,
  internet: 130,
  cafeCapsulas: 80,
  agua: 15,
  limpeza: 100,
  analisePessoal: 880,
  supervisao: 100,
  formacao: 100,
}

const DEFAULT_DESPESAS_FIXAS_PESSOAL = {
  aluguelCondominio: 3665,
  energia: 180,
  agua: 120,
  internet: 120,
  diarista: 400,
  celular: 150,
  netflix: 50,
  amazon: 20,
  crunchyroll: 30,
  icloud: 70,
  seguroVida: 138,
  remedios: 300,
  racao: 350,
  sache: 100,
  areia: 200,
  gasolina: 300,
  ipva: 188,
  seguroCarro: 108,
}

function loadFromStorage(key, defaultValue) {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch {
    return defaultValue
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error('localStorage error:', e)
  }
}

export function AppProvider({ children }) {
  const [onboardingDone, setOnboardingDone] = useState(() =>
    loadFromStorage('miau_onboarding', false)
  )
  const [config, setConfig] = useState(() =>
    loadFromStorage('miau_config', DEFAULT_CONFIG)
  )
  const [patrimonio, setPatrimonio] = useState(() =>
    loadFromStorage('miau_patrimonio', DEFAULT_PATRIMONIO)
  )
  const [sessoes, setSessoes] = useState(() =>
    loadFromStorage('miau_sessoes', [])
  )
  const [despesasPessoais, setDespesasPessoais] = useState(() =>
    loadFromStorage('miau_despesas_pessoais', [])
  )
  const [despesasConsultorio, setDespesasConsultorio] = useState(() =>
    loadFromStorage('miau_despesas_consultorio', [])
  )
  const [aportes, setAportes] = useState(() =>
    loadFromStorage('miau_aportes', [])
  )
  const [ultimoRegistro, setUltimoRegistro] = useState(() =>
    loadFromStorage('miau_ultimo_registro', null)
  )

  const mesAtual = format(new Date(), 'yyyy-MM')

  // Persist whenever state changes
  useEffect(() => { saveToStorage('miau_config', config) }, [config])
  useEffect(() => { saveToStorage('miau_patrimonio', patrimonio) }, [patrimonio])
  useEffect(() => { saveToStorage('miau_sessoes', sessoes) }, [sessoes])
  useEffect(() => { saveToStorage('miau_despesas_pessoais', despesasPessoais) }, [despesasPessoais])
  useEffect(() => { saveToStorage('miau_despesas_consultorio', despesasConsultorio) }, [despesasConsultorio])
  useEffect(() => { saveToStorage('miau_aportes', aportes) }, [aportes])
  useEffect(() => { saveToStorage('miau_ultimo_registro', ultimoRegistro) }, [ultimoRegistro])
  useEffect(() => { saveToStorage('miau_onboarding', onboardingDone) }, [onboardingDone])

  // Garante que despesas do mês atual existam
  const getDespesasMes = useCallback((mes = mesAtual) => {
    const existing = despesasPessoais.find(d => d.mes === mes)
    if (existing) return existing
    return {
      mes,
      fixas: { ...DEFAULT_DESPESAS_FIXAS_PESSOAL },
      variaveis: [],
      extras: [],
    }
  }, [despesasPessoais, mesAtual])

  const getDespesasConsultorioMes = useCallback((mes = mesAtual) => {
    const existing = despesasConsultorio.find(d => d.mes === mes)
    if (existing) return existing
    return {
      mes,
      fixas: { ...DEFAULT_DESPESAS_FIXAS_CONSULTORIO },
      marketing: [],
      variáveis: [],
    }
  }, [despesasConsultorio, mesAtual])

  const getAporteMes = useCallback((mes = mesAtual) => {
    const existing = aportes.find(a => a.mes === mes)
    if (existing) return existing
    return {
      mes,
      alocacaoSliders: { investimento: 0.40, viagem: 0.25, estiloVida: 0.35 },
      aporteItauDI: 0,
      aporteTesouro: 0,
      aporteAcoes: 0,
      aporteFIIs: 0,
      aporteStocksEUA: 0,
      aporteREITs: 0,
      aporteBitcoin: 0,
      aplicado: false,
    }
  }, [aportes, mesAtual])

  const saveDespesasPessoais = useCallback((dados, mes = mesAtual) => {
    setDespesasPessoais(prev => {
      const filtered = prev.filter(d => d.mes !== mes)
      return [...filtered, { ...dados, mes }]
    })
    registrarAtividade()
  }, [mesAtual])

  const saveDespesasConsultorio = useCallback((dados, mes = mesAtual) => {
    setDespesasConsultorio(prev => {
      const filtered = prev.filter(d => d.mes !== mes)
      return [...filtered, { ...dados, mes }]
    })
    registrarAtividade()
  }, [mesAtual])

  const saveAporte = useCallback((dados, mes = mesAtual) => {
    setAportes(prev => {
      const filtered = prev.filter(a => a.mes !== mes)
      return [...filtered, { ...dados, mes }]
    })
    registrarAtividade()
  }, [mesAtual])

  const addSessao = useCallback((sessao) => {
    const nova = { ...sessao, id: uuidv4() }
    setSessoes(prev => [...prev, nova])
    registrarAtividade()
    return nova
  }, [])

  const updateSessao = useCallback((id, dados) => {
    setSessoes(prev => prev.map(s => s.id === id ? { ...s, ...dados } : s))
  }, [])

  const deleteSessao = useCallback((id) => {
    setSessoes(prev => prev.filter(s => s.id !== id))
  }, [])

  const registrarAtividade = useCallback(() => {
    setUltimoRegistro(format(new Date(), 'yyyy-MM-dd'))
  }, [])

  // Cálculos financeiros do mês
  const calcularMes = useCallback((mes = mesAtual) => {
    const sessoesDoMes = sessoes.filter(s =>
      s.data && s.data.startsWith(mes) && s.status === 'realizada'
    )
    const receitaRealizada = sessoesDoMes
      .filter(s => s.pagamento === 'pago')
      .reduce((sum, s) => sum + (s.valor || 0), 0)
    const receitaPendente = sessoesDoMes
      .filter(s => s.pagamento === 'pendente')
      .reduce((sum, s) => sum + (s.valor || 0), 0)
    const receitaBruta = receitaRealizada + receitaPendente

    const dcMes = getDespesasConsultorioMes(mes)
    const totalFixasConsultorio = Object.values(dcMes.fixas || {}).reduce((a, b) => a + (b || 0), 0)
    const totalMarketingConsultorio = (dcMes.marketing || []).reduce((a, b) => a + (b.valor || 0), 0)
    const totalVariaveisConsultorio = (dcMes.variáveis || []).reduce((a, b) => a + (b.valor || 0), 0)
    const totalDespesasConsultorio = totalFixasConsultorio + totalMarketingConsultorio + totalVariaveisConsultorio

    const dpMes = getDespesasMes(mes)
    const totalFixasPessoal = Object.values(dpMes.fixas || {}).reduce((a, b) => a + (b || 0), 0)
    const totalVariaveisPessoal = (dpMes.variaveis || []).reduce((a, b) => a + (b.valor || 0), 0)
    const totalExtrasPessoal = (dpMes.extras || []).reduce((a, b) => a + (b.valor || 0), 0)
    const totalDespesasPessoal = totalFixasPessoal + totalVariaveisPessoal + totalExtrasPessoal

    const receitaLiquida = receitaBruta - totalDespesasConsultorio
    const saldoDisponivel = receitaLiquida - totalDespesasPessoal

    const slots = config.slotsPorDia * config.diasAtendimento.length * 4 // aprox 4 semanas
    const ocupacao = slots > 0 ? (sessoesDoMes.length / slots) * 100 : 0

    return {
      receitaRealizada,
      receitaPendente,
      receitaBruta,
      totalDespesasConsultorio,
      totalDespesasPessoal,
      receitaLiquida,
      saldoDisponivel,
      sessoesMes: sessoesDoMes.length,
      slotsTotal: slots,
      ocupacao,
    }
  }, [sessoes, getDespesasConsultorioMes, getDespesasMes, config])

  // Estado do gatinho baseado em dias sem registro
  const estadoGatinho = useCallback(() => {
    if (!ultimoRegistro) return 'triste'
    const hoje = new Date()
    const ultimo = new Date(ultimoRegistro)
    const dias = Math.floor((hoje - ultimo) / (1000 * 60 * 60 * 24))
    if (dias === 0) return 'feliz'
    if (dias <= 3) return 'contente'
    if (dias <= 6) return 'entediado'
    if (dias <= 13) return 'comFome'
    if (dias <= 29) return 'triste'
    return 'bravo'
  }, [ultimoRegistro])

  const diasSemRegistro = useCallback(() => {
    if (!ultimoRegistro) return 999
    const hoje = new Date()
    const ultimo = new Date(ultimoRegistro)
    return Math.floor((hoje - ultimo) / (1000 * 60 * 60 * 24))
  }, [ultimoRegistro])

  const totalPatrimonio = Object.values(patrimonio).reduce((a, b) => a + (b || 0), 0)

  const value = {
    onboardingDone, setOnboardingDone,
    config, setConfig,
    patrimonio, setPatrimonio,
    sessoes, setSessoes,
    addSessao, updateSessao, deleteSessao,
    despesasPessoais, saveDespesasPessoais, getDespesasMes,
    despesasConsultorio, saveDespesasConsultorio, getDespesasConsultorioMes,
    aportes, saveAporte, getAporteMes,
    ultimoRegistro, registrarAtividade,
    mesAtual,
    calcularMes,
    estadoGatinho,
    diasSemRegistro,
    totalPatrimonio,
    DEFAULT_DESPESAS_FIXAS_CONSULTORIO,
    DEFAULT_DESPESAS_FIXAS_PESSOAL,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider')
  return ctx
}
