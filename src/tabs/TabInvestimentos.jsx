import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { Card, SectionTitle, Btn, ProgressBar, Badge, Alert } from '../components/ui'

const ATIVOS = [
  { key: 'carteiraItauDI', label: 'Itaú DI', grupo: 'Renda Fixa', tag: 'entrada apê', cor: '#c8a96e' },
  { key: 'carteiraTesouroIPCA', label: 'Tesouro IPCA+', grupo: 'Renda Fixa', tag: 'aposentadoria', cor: '#c8a96e' },
  { key: 'carteiraAcoesBR', label: 'Ações BR (ETF)', grupo: 'Renda Variável', tag: '', cor: '#7eb8a4' },
  { key: 'carteiraFIIs', label: 'FIIs Brasil', grupo: 'Renda Variável', tag: '', cor: '#7eb8a4' },
  { key: 'carteiraStocksEUA', label: 'Stocks EUA (ETF)', grupo: 'Renda Variável', tag: '', cor: '#7eb8a4' },
  { key: 'carteiraREITs', label: 'REITs EUA (ETF)', grupo: 'Renda Variável', tag: '', cor: '#7eb8a4' },
  { key: 'carteiraBitcoin', label: 'Bitcoin (ETF)', grupo: 'Reserva de Valor', tag: '', cor: '#f2c94c' },
]

function SliderAlocacao({ alocacao, onChangeAlocacao, saldoDisponivel }) {
  const { investimento, viagem, estiloVida } = alocacao

  const handleChange = (key, value) => {
    const v = Math.max(0, Math.min(100, Number(value)))
    const resto = 100 - v
    const outros = key === 'investimento'
      ? { viagem: Math.round(viagem / (viagem + estiloVida) * resto) || Math.floor(resto / 2), estiloVida: 0 }
      : key === 'viagem'
      ? { investimento: Math.round(investimento / (investimento + estiloVida) * resto) || Math.floor(resto / 2), estiloVida: 0 }
      : { investimento: Math.round(investimento / (investimento + viagem) * resto) || Math.floor(resto / 2), viagem: 0 }

    if (key === 'investimento') {
      const r = resto
      const v2 = outros.viagem
      const e2 = r - v2
      onChangeAlocacao({ investimento: v, viagem: v2, estiloVida: Math.max(0, e2) })
    } else if (key === 'viagem') {
      const r = resto
      const i2 = outros.investimento
      const e2 = r - i2
      onChangeAlocacao({ investimento: i2, viagem: v, estiloVida: Math.max(0, e2) })
    } else {
      const r = resto
      const i2 = outros.investimento
      const v2 = r - i2
      onChangeAlocacao({ investimento: i2, viagem: Math.max(0, v2), estiloVida: v })
    }
  }

  const sliders = [
    { key: 'investimento', label: '📈 Investimento LP', pct: investimento, cor: '#c8a96e' },
    { key: 'viagem', label: '✈️ Viagem', pct: viagem, cor: '#7eb8a4' },
    { key: 'estiloVida', label: '✨ Estilo de vida', pct: estiloVida, cor: '#6fcf97' },
  ]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-muted">Saldo disponível para alocar</p>
        <p className="font-mono text-lg text-dourado">
          R$ {saldoDisponivel.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
        </p>
      </div>

      {sliders.map(({ key, label, pct, cor }) => {
        const valor = Math.round(saldoDisponivel * pct / 100)
        return (
          <div key={key} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-texto">{label}</span>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm" style={{ color: cor }}>
                  R$ {valor.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                </span>
                <span className="font-mono text-sm text-muted w-10 text-right">{pct}%</span>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={pct}
              onChange={e => handleChange(key, e.target.value)}
              style={{
                width: '100%',
                background: `linear-gradient(to right, ${cor} ${pct}%, #2a2a2a ${pct}%)`,
              }}
            />
          </div>
        )
      })}

      <div className="flex items-center justify-between pt-2 border-t border-border">
        <span className="text-xs text-muted">Total alocado</span>
        <Badge cor={investimento + viagem + estiloVida === 100 ? 'verde' : 'vermelho'}>
          {investimento + viagem + estiloVida}%
        </Badge>
      </div>
    </div>
  )
}

export default function TabInvestimentos() {
  const { patrimonio, setPatrimonio, calcularMes, getAporteMes, saveAporte, mesAtual, config } = useApp()
  const [aba, setAba] = useState('alocacao')

  const { saldoDisponivel } = calcularMes()
  const aporteMes = getAporteMes()
  // Converte de decimal (0-1) para inteiro (0-100) para uso nos sliders
  const [alocacao, setAlocacao] = useState({
    investimento: Math.round((aporteMes.alocacaoSliders.investimento || 0.40) * 100),
    viagem: Math.round((aporteMes.alocacaoSliders.viagem || 0.25) * 100),
    estiloVida: Math.round((aporteMes.alocacaoSliders.estiloVida || 0.35) * 100),
  })
  const [aporteValues, setAporteValues] = useState({
    aporteItauDI: aporteMes.aporteItauDI || 0,
    aporteTesouro: aporteMes.aporteTesouro || 0,
    aporteAcoes: aporteMes.aporteAcoes || 0,
    aporteFIIs: aporteMes.aporteFIIs || 0,
    aporteStocksEUA: aporteMes.aporteStocksEUA || 0,
    aporteREITs: aporteMes.aporteREITs || 0,
    aporteBitcoin: aporteMes.aporteBitcoin || 0,
  })
  const [saldosAtivos, setSaldosAtivos] = useState({ ...patrimonio })

  const totalPatrimonio = ATIVOS.reduce((s, a) => s + (saldosAtivos[a.key] || 0), 0)
  const totalReserva = saldosAtivos.reservaEmergencia || 0
  const carteiraInvestida = totalPatrimonio

  // Meses de emergência
  const { totalDespesasPessoal, totalDespesasConsultorio } = calcularMes()
  const gastoMensal = totalDespesasPessoal + totalDespesasConsultorio
  const mesesEmergencia = gastoMensal > 0 ? totalReserva / gastoMensal : 0

  // Meta apê
  const metaEntrada = (config.metas?.ape?.valor || 600000) * (config.metas?.ape?.entrada || 0.2)
  const entradaAtual = saldosAtivos.carteiraItauDI || 0
  const anoMeta = config.metas?.ape?.ano || 2031
  const mesesParaMeta = (anoMeta - new Date().getFullYear()) * 12
  const aporteMensalNecessario = mesesParaMeta > 0
    ? (metaEntrada - entradaAtual) / mesesParaMeta
    : 0

  // Converte de inteiro (0-100) de volta para decimal (0-1) ao salvar
  const alocacaoDecimal = {
    investimento: alocacao.investimento / 100,
    viagem: alocacao.viagem / 100,
    estiloVida: alocacao.estiloVida / 100,
  }

  const salvarAlocacao = () => {
    saveAporte({
      ...aporteMes,
      alocacaoSliders: alocacaoDecimal,
      ...aporteValues,
    })
  }

  const aplicarMes = () => {
    saveAporte({ ...aporteMes, alocacaoSliders: alocacaoDecimal, ...aporteValues, aplicado: true })
    // Atualiza patrimônio com os aportes
    setPatrimonio(p => ({
      ...p,
      carteiraItauDI: (p.carteiraItauDI || 0) + (aporteValues.aporteItauDI || 0),
      carteiraTesouroIPCA: (p.carteiraTesouroIPCA || 0) + (aporteValues.aporteTesouro || 0),
      carteiraAcoesBR: (p.carteiraAcoesBR || 0) + (aporteValues.aporteAcoes || 0),
      carteiraFIIs: (p.carteiraFIIs || 0) + (aporteValues.aporteFIIs || 0),
      carteiraStocksEUA: (p.carteiraStocksEUA || 0) + (aporteValues.aporteStocksEUA || 0),
      carteiraREITs: (p.carteiraREITs || 0) + (aporteValues.aporteREITs || 0),
      carteiraBitcoin: (p.carteiraBitcoin || 0) + (aporteValues.aporteBitcoin || 0),
    }))
  }

  const grupoAtivos = useMemo(() => {
    const grupos = {}
    ATIVOS.forEach(a => {
      if (!grupos[a.grupo]) grupos[a.grupo] = []
      grupos[a.grupo].push(a)
    })
    return grupos
  }, [])

  return (
    <div className="space-y-5">
      <h1 className="font-serif text-2xl text-dourado">💰 Investimentos</h1>

      {mesesEmergencia > 0 && mesesEmergencia < 6 && (
        <Alert tipo="vermelho">
          🚨 Reserva de emergência cobre apenas {mesesEmergencia.toFixed(1)} meses. Recomendado: 6 meses.
        </Alert>
      )}

      {/* Sub-abas */}
      <div className="flex gap-1 bg-card rounded-xl p-1">
        {[
          { id: 'alocacao', label: 'Alocação' },
          { id: 'carteira', label: 'Carteira' },
          { id: 'metas', label: 'Metas' },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setAba(t.id)}
            className={`flex-1 py-2 rounded-lg text-sm transition-all ${
              aba === t.id ? 'bg-dourado text-black font-medium' : 'text-muted hover:text-texto'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {aba === 'alocacao' && (
        <div className="space-y-4">
          <Card>
            <SectionTitle icon="🎛️">Alocação do mês</SectionTitle>
            <SliderAlocacao
              alocacao={alocacao}
              onChangeAlocacao={setAlocacao}
              saldoDisponivel={Math.max(0, saldoDisponivel)}
            />
          </Card>

          <Card>
            <SectionTitle icon="📥">Aportes realizados</SectionTitle>
            <div className="space-y-2">
              {[
                { key: 'aporteItauDI', label: 'Itaú DI' },
                { key: 'aporteTesouro', label: 'Tesouro IPCA+' },
                { key: 'aporteAcoes', label: 'Ações BR' },
                { key: 'aporteFIIs', label: 'FIIs' },
                { key: 'aporteStocksEUA', label: 'Stocks EUA' },
                { key: 'aporteREITs', label: 'REITs EUA' },
                { key: 'aporteBitcoin', label: 'Bitcoin' },
              ].map(({ key, label }) => (
                <div key={key} className="flex items-center gap-3">
                  <span className="flex-1 text-sm text-texto">{label}</span>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-xs">R$</span>
                    <input
                      type="number"
                      className="w-28 bg-surface border border-border rounded-lg pl-7 pr-2 py-1.5 text-sm text-right text-texto focus:outline-none focus:border-dourado font-mono"
                      value={aporteValues[key] || 0}
                      onChange={e => setAporteValues(v => ({ ...v, [key]: Number(e.target.value) }))}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-4 pt-3 border-t border-border">
              <Btn variant="secondary" className="flex-1" onClick={salvarAlocacao}>Salvar rascunho</Btn>
              <Btn className="flex-1" onClick={aplicarMes}>✅ Aplicar mês</Btn>
            </div>
          </Card>
        </div>
      )}

      {aba === 'carteira' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <p className="text-xs text-muted mb-1">🛡️ Reserva emergência</p>
              <p className="font-mono text-lg text-teal">
                R$ {totalReserva.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
              </p>
              <Badge cor={mesesEmergencia >= 6 ? 'verde' : 'vermelho'} className="mt-1">
                {mesesEmergencia.toFixed(1)} meses
              </Badge>
            </Card>
            <Card>
              <p className="text-xs text-muted mb-1">📊 Carteira total</p>
              <p className="font-mono text-lg text-dourado">
                R$ {carteiraInvestida.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
              </p>
            </Card>
          </div>

          {/* Reserva de emergência */}
          <Card>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-muted">Reserva de emergência</p>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-xs">R$</span>
              <input
                type="number"
                className="w-full bg-surface border border-border rounded-lg pl-7 pr-3 py-2 text-texto text-sm focus:outline-none focus:border-dourado font-mono"
                value={saldosAtivos.reservaEmergencia || 0}
                onChange={e => setSaldosAtivos(s => ({ ...s, reservaEmergencia: Number(e.target.value) }))}
              />
            </div>
          </Card>

          {Object.entries(grupoAtivos).map(([grupo, ativos]) => (
            <Card key={grupo}>
              <p className="text-xs font-medium text-dourado mb-3">{grupo}</p>
              {ativos.map(ativo => {
                const saldo = saldosAtivos[ativo.key] || 0
                const pct = carteiraInvestida > 0 ? (saldo / carteiraInvestida) * 100 : 0
                return (
                  <div key={ativo.key} className="mb-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="flex-1 text-sm text-texto">{ativo.label}</span>
                      {ativo.tag && <Badge cor="muted">{ativo.tag}</Badge>}
                      <span className="font-mono text-xs text-muted">{pct.toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted text-xs">R$</span>
                        <input
                          type="number"
                          className="w-full bg-surface border border-border rounded-lg pl-7 pr-2 py-1.5 text-sm text-right text-texto focus:outline-none focus:border-dourado font-mono"
                          value={saldo}
                          onChange={e => setSaldosAtivos(s => ({ ...s, [ativo.key]: Number(e.target.value) }))}
                        />
                      </div>
                    </div>
                    <div className="mt-1">
                      <div className="h-1.5 rounded-full bg-border overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, background: ativo.cor }}
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </Card>
          ))}

          <Btn className="w-full" onClick={() => setPatrimonio(saldosAtivos)}>
            Salvar patrimônio
          </Btn>
        </div>
      )}

      {aba === 'metas' && (
        <div className="space-y-4">
          {/* Meta apê */}
          <Card>
            <SectionTitle icon="🏠">Meta Apartamento {anoMeta}</SectionTitle>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted">Progresso entrada (20%)</span>
                <span className="font-mono text-sm text-dourado">
                  R$ {entradaAtual.toLocaleString('pt-BR', { minimumFractionDigits: 0 })} / R$ {metaEntrada.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                </span>
              </div>
              <ProgressBar value={entradaAtual} max={metaEntrada} cor="#c8a96e" />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-surface rounded-xl p-3">
                  <p className="text-xs text-muted">Meses restantes</p>
                  <p className="font-mono text-dourado">{mesesParaMeta}</p>
                </div>
                <div className="bg-surface rounded-xl p-3">
                  <p className="text-xs text-muted">Aporte necessário/mês</p>
                  <p className="font-mono text-dourado">
                    R$ {aporteMensalNecessario.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Simulador */}
          <Card>
            <SectionTitle icon="🔮">Simulador projeção</SectionTitle>
            <p className="text-xs text-muted">
              Com CDI ~10,5% a.a. e aporte de R$ {config.metas?.investimentoMensal?.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}/mês:
            </p>
            {[1, 2, 3, 5].map(anos => {
              const cdi = 0.105
              const r = cdi / 12
              const n = anos * 12
              const aporte = config.metas?.investimentoMensal || 3000
              const futuro = entradaAtual * Math.pow(1 + r, n) + aporte * ((Math.pow(1 + r, n) - 1) / r)
              return (
                <div key={anos} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <span className="text-sm text-texto">Em {anos} ano{anos > 1 ? 's' : ''} ({new Date().getFullYear() + anos})</span>
                  <span className="font-mono text-sm text-dourado">
                    R$ {Math.round(futuro).toLocaleString('pt-BR')}
                  </span>
                </div>
              )
            })}
          </Card>

          {/* Meta aposentadoria */}
          <Card>
            <SectionTitle icon="🌅">Tesouro IPCA+ — Aposentadoria 2050</SectionTitle>
            <p className="font-mono text-dourado text-lg">
              R$ {(saldosAtivos.carteiraTesouroIPCA || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </p>
            <p className="text-xs text-muted mt-1">Saldo atual · Vencimento 2050</p>
          </Card>
        </div>
      )}
    </div>
  )
}
