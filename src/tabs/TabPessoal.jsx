import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { Card, SectionTitle, Btn, Alert } from '../components/ui'
import { v4 as uuidv4 } from 'uuid'

const CATEGORIAS = [
  { value: 'alimentacao', label: '🍽️ Alimentação' },
  { value: 'saude', label: '💊 Saúde' },
  { value: 'beleza', label: '💅 Beleza e Cuidados' },
  { value: 'lazer', label: '🎮 Lazer' },
  { value: 'vestuario', label: '👗 Vestuário' },
  { value: 'transporte', label: '🚗 Transporte' },
  { value: 'outros', label: '📦 Outros' },
]

const GRUPOS_FIXAS = {
  '🏠 Moradia': ['aluguelCondominio', 'energia', 'agua', 'internet', 'diarista'],
  '📱 Assinaturas': ['celular', 'netflix', 'amazon', 'crunchyroll', 'icloud'],
  '❤️ Saúde': ['seguroVida', 'remedios'],
  '🐱 Pets': ['racao', 'sache', 'areia'],
  '🚗 Carro': ['gasolina', 'ipva', 'seguroCarro'],
}

const LABELS_FIXAS = {
  aluguelCondominio: 'Aluguel + Condomínio',
  energia: 'Energia',
  agua: 'Água',
  internet: 'Internet',
  diarista: 'Diarista',
  celular: 'Celular',
  netflix: 'Netflix',
  amazon: 'Amazon Prime',
  crunchyroll: 'Crunchyroll',
  icloud: 'iCloud',
  seguroVida: 'Seguro de Vida',
  remedios: 'Remédios',
  racao: 'Ração',
  sache: 'Sachê',
  areia: 'Areia',
  gasolina: 'Gasolina',
  ipva: 'IPVA',
  seguroCarro: 'Seguro Carro',
}

export default function TabPessoal() {
  const { getDespesasMes, saveDespesasPessoais, despesasPessoais, mesAtual } = useApp()
  const [aba, setAba] = useState('fixas')
  const dados = getDespesasMes()
  const [local, setLocal] = useState(dados)

  const [novaVar, setNovaVar] = useState({ categoria: 'alimentacao', descricao: '', valor: '' })
  const [novaExtra, setNovaExtra] = useState({ descricao: '', valor: '' })

  const totalFixas = useMemo(
    () => Object.values(local.fixas || {}).reduce((a, b) => a + (b || 0), 0),
    [local.fixas]
  )
  const totalVariaveis = useMemo(
    () => (local.variaveis || []).reduce((a, b) => a + (b.valor || 0), 0),
    [local.variaveis]
  )
  const totalExtras = useMemo(
    () => (local.extras || []).reduce((a, b) => a + (b.valor || 0), 0),
    [local.extras]
  )
  const total = totalFixas + totalVariaveis + totalExtras

  // Mes anterior para comparação
  const [anoMes, numMes] = mesAtual.split('-').map(Number)
  const mesAntStr = `${numMes === 1 ? anoMes - 1 : anoMes}-${String(numMes === 1 ? 12 : numMes - 1).padStart(2, '0')}`
  const mesAnt = getDespesasMes(mesAntStr)
  const totalMesAnt = Object.values(mesAnt.fixas || {}).reduce((a, b) => a + (b || 0), 0) +
    (mesAnt.variaveis || []).reduce((a, b) => a + (b.valor || 0), 0)

  const addVariavel = () => {
    if (!novaVar.descricao || !novaVar.valor) return
    setLocal(l => ({
      ...l,
      variaveis: [...(l.variaveis || []), { ...novaVar, id: uuidv4(), valor: Number(novaVar.valor) }]
    }))
    setNovaVar({ categoria: 'alimentacao', descricao: '', valor: '' })
  }

  const addExtra = () => {
    if (!novaExtra.descricao || !novaExtra.valor) return
    setLocal(l => ({
      ...l,
      extras: [...(l.extras || []), { ...novaExtra, id: uuidv4(), valor: Number(novaExtra.valor) }]
    }))
    setNovaExtra({ descricao: '', valor: '' })
  }

  const save = () => saveDespesasPessoais(local)

  const copiarMesAnterior = () => {
    const ant = getDespesasMes(mesAntStr)
    setLocal(l => ({ ...l, fixas: { ...ant.fixas } }))
  }

  // Agrupamento por categoria
  const gastosPorCategoria = useMemo(() => {
    const acc = {}
    ;(local.variaveis || []).forEach(v => {
      acc[v.categoria] = (acc[v.categoria] || 0) + v.valor
    })
    return Object.entries(acc).sort((a, b) => b[1] - a[1])
  }, [local.variaveis])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl text-dourado">🏠 Pessoal</h1>
        <Btn size="sm" variant="secondary" onClick={copiarMesAnterior}>📋 Copiar mês anterior</Btn>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <p className="text-xs text-muted mb-1">Fixas</p>
          <p className="font-mono text-lg text-texto">R$ {totalFixas.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted mb-1">Variáveis</p>
          <p className="font-mono text-lg text-amarelo">R$ {totalVariaveis.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted mb-1">Total</p>
          <p className="font-mono text-lg text-texto">R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</p>
          {totalMesAnt > 0 && (
            <p className={`text-xs mt-0.5 ${total > totalMesAnt ? 'text-vermelho' : 'text-verde'}`}>
              {total > totalMesAnt ? '▲' : '▼'} {Math.abs(total - totalMesAnt).toLocaleString('pt-BR', { minimumFractionDigits: 0 })} vs mês ant.
            </p>
          )}
        </Card>
      </div>

      {/* Sub-abas */}
      <div className="flex gap-1 bg-card rounded-xl p-1">
        {[
          { id: 'fixas', label: 'Fixas' },
          { id: 'variaveis', label: 'Variáveis' },
          { id: 'extras', label: 'Extras' },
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

      {aba === 'fixas' && (
        <Card>
          <div className="space-y-4">
            {Object.entries(GRUPOS_FIXAS).map(([grupo, campos]) => (
              <div key={grupo}>
                <p className="text-xs font-medium text-dourado mb-2">{grupo}</p>
                {campos.map(key => (
                  <div key={key} className="flex items-center gap-3 mb-1.5">
                    <span className="flex-1 text-sm text-texto">{LABELS_FIXAS[key]}</span>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-xs">R$</span>
                      <input
                        type="number"
                        className="w-28 bg-surface border border-border rounded-lg pl-7 pr-2 py-1.5 text-sm text-right text-texto focus:outline-none focus:border-dourado font-mono"
                        value={local.fixas?.[key] ?? 0}
                        onChange={e => setLocal(l => ({ ...l, fixas: { ...l.fixas, [key]: Number(e.target.value) } }))}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ))}
            <div className="border-t border-border pt-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted">Total fixas</p>
                <p className="font-mono text-lg text-texto">R$ {totalFixas.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</p>
              </div>
              <Btn onClick={save}>Salvar</Btn>
            </div>
          </div>
        </Card>
      )}

      {aba === 'variaveis' && (
        <div className="space-y-4">
          {/* Top categorias */}
          {gastosPorCategoria.length > 0 && (
            <Card>
              <p className="text-xs text-muted mb-3">Top categorias</p>
              {gastosPorCategoria.slice(0, 3).map(([cat, val]) => (
                <div key={cat} className="flex items-center gap-2 mb-1.5">
                  <span className="text-sm text-texto flex-1">
                    {CATEGORIAS.find(c => c.value === cat)?.label || cat}
                  </span>
                  <span className="font-mono text-sm text-amarelo">
                    R$ {val.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                  </span>
                </div>
              ))}
            </Card>
          )}

          {/* Adicionar */}
          <Card>
            <p className="text-xs text-muted mb-3">Adicionar gasto variável</p>
            <div className="space-y-2">
              <select
                value={novaVar.categoria}
                onChange={e => setNovaVar(v => ({ ...v, categoria: e.target.value }))}
                className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-texto text-sm focus:outline-none focus:border-dourado"
              >
                {CATEGORIAS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
              <div className="flex gap-2">
                <input
                  className="flex-1 bg-surface border border-border rounded-xl px-3 py-2 text-texto text-sm focus:outline-none focus:border-dourado"
                  placeholder="Descrição"
                  value={novaVar.descricao}
                  onChange={e => setNovaVar(v => ({ ...v, descricao: e.target.value }))}
                />
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-xs">R$</span>
                  <input
                    type="number"
                    className="w-28 bg-surface border border-border rounded-xl pl-7 pr-3 py-2 text-texto text-sm focus:outline-none focus:border-dourado font-mono"
                    placeholder="0"
                    value={novaVar.valor}
                    onChange={e => setNovaVar(v => ({ ...v, valor: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && addVariavel()}
                  />
                </div>
                <Btn onClick={addVariavel}>+</Btn>
              </div>
            </div>
          </Card>

          {/* Lista */}
          {(local.variaveis || []).length > 0 ? (
            <div className="space-y-2">
              {(local.variaveis || []).map((v, i) => (
                <Card key={v.id} className="flex items-center gap-3 py-2">
                  <span className="text-xs">
                    {CATEGORIAS.find(c => c.value === v.categoria)?.label?.split(' ')[0] || '📦'}
                  </span>
                  <span className="flex-1 text-sm text-texto">{v.descricao}</span>
                  <span className="font-mono text-sm text-amarelo">R$ {v.valor.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</span>
                  <button
                    onClick={() => {
                      setLocal(l => ({ ...l, variaveis: l.variaveis.filter((_, j) => j !== i) }))
                    }}
                    className="text-muted hover:text-vermelho"
                  >×</button>
                </Card>
              ))}
              <div className="text-right">
                <Btn size="sm" onClick={save}>Salvar alterações</Btn>
              </div>
            </div>
          ) : (
            <Card>
              <p className="text-center text-muted py-6">Nenhum gasto variável registrado</p>
            </Card>
          )}
        </div>
      )}

      {aba === 'extras' && (
        <div className="space-y-4">
          <Card>
            <p className="text-xs text-muted mb-3">Adicionar gasto extra / único</p>
            <div className="flex gap-2">
              <input
                className="flex-1 bg-surface border border-border rounded-xl px-3 py-2 text-texto text-sm focus:outline-none focus:border-dourado"
                placeholder="Descrição"
                value={novaExtra.descricao}
                onChange={e => setNovaExtra(v => ({ ...v, descricao: e.target.value }))}
              />
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-xs">R$</span>
                <input
                  type="number"
                  className="w-28 bg-surface border border-border rounded-xl pl-7 pr-3 py-2 text-texto text-sm focus:outline-none focus:border-dourado font-mono"
                  placeholder="0"
                  value={novaExtra.valor}
                  onChange={e => setNovaExtra(v => ({ ...v, valor: e.target.value }))}
                />
              </div>
              <Btn onClick={addExtra}>+</Btn>
            </div>
          </Card>

          {(local.extras || []).length > 0 ? (
            <div className="space-y-2">
              {(local.extras || []).map((v, i) => (
                <Card key={v.id} className="flex items-center gap-3">
                  <span className="flex-1 text-sm text-texto">{v.descricao}</span>
                  <span className="font-mono text-sm text-amarelo">R$ {v.valor.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</span>
                  <button
                    onClick={() => setLocal(l => ({ ...l, extras: l.extras.filter((_, j) => j !== i) }))}
                    className="text-muted hover:text-vermelho"
                  >×</button>
                </Card>
              ))}
              <div className="text-right">
                <Btn size="sm" onClick={save}>Salvar</Btn>
              </div>
            </div>
          ) : (
            <Card>
              <p className="text-center text-muted py-6">Nenhum gasto extra registrado</p>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
