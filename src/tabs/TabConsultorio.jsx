import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { Card, Badge, SectionTitle, Btn, Input, Select, Modal, Alert } from '../components/ui'
import { format, parseISO, differenceInMonths } from 'date-fns'
import { v4 as uuidv4 } from 'uuid'

const STATUS_OPTS = [
  { value: 'realizada', label: 'Realizada' },
  { value: 'cancelada', label: 'Cancelada' },
  { value: 'falta', label: 'Falta' },
  { value: 'remarcada', label: 'Remarcada' },
]
const PAGAMENTO_OPTS = [
  { value: 'pago', label: 'Pago' },
  { value: 'pendente', label: 'Pendente' },
  { value: 'isento', label: 'Isento' },
]
const FORMA_OPTS = [
  { value: 'pix', label: 'PIX' },
  { value: 'dinheiro', label: 'Dinheiro' },
  { value: 'cartao', label: 'Cartão' },
  { value: 'transferencia', label: 'Transferência' },
]

const STATUS_CORES = {
  realizada: '#6fcf97',
  cancelada: '#eb5757',
  falta: '#eb5757',
  remarcada: '#56ccf2',
}

function SessaoForm({ onSave, onClose, inicial, honorario }) {
  const [form, setForm] = useState(inicial || {
    data: format(new Date(), 'yyyy-MM-dd'),
    pacienteCodigo: '',
    valor: honorario,
    status: 'realizada',
    pagamento: 'pago',
    forma: 'pix',
  })

  const s = (key) => (e) => setForm(f => ({ ...f, [key]: key === 'valor' ? Number(e.target.value) : e.target.value }))

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Input label="Data" type="date" value={form.data} onChange={s('data')} />
        <Input label="Código/Pseudônimo" value={form.pacienteCodigo} onChange={s('pacienteCodigo')} placeholder="P01" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Valor (R$)" type="number" value={form.valor} onChange={s('valor')} />
        <Select label="Status" value={form.status} onChange={s('status')} options={STATUS_OPTS} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Select label="Pagamento" value={form.pagamento} onChange={s('pagamento')} options={PAGAMENTO_OPTS} />
        <Select label="Forma" value={form.forma} onChange={s('forma')} options={FORMA_OPTS} />
      </div>
      <div className="flex gap-2 mt-2">
        <Btn variant="secondary" onClick={onClose} className="flex-1">Cancelar</Btn>
        <Btn onClick={() => onSave(form)} className="flex-1">
          {inicial ? 'Salvar' : 'Adicionar sessão'}
        </Btn>
      </div>
    </div>
  )
}

function DespesasConsultorioPanel() {
  const { getDespesasConsultorioMes, saveDespesasConsultorio, mesAtual, registrarAtividade } = useApp()
  const dados = getDespesasConsultorioMes()
  const [local, setLocal] = useState(dados)

  const fixas = [
    { key: 'aluguel', label: 'Aluguel consultório' },
    { key: 'condominio', label: 'Condomínio' },
    { key: 'energia', label: 'Energia' },
    { key: 'internet', label: 'Internet' },
    { key: 'cafeCapsulas', label: 'Cápsulas café' },
    { key: 'agua', label: 'Água 20L' },
    { key: 'limpeza', label: 'Limpeza (÷3)' },
    { key: 'analisePessoal', label: 'Análise pessoal' },
    { key: 'supervisao', label: 'Supervisão clínica' },
    { key: 'formacao', label: 'Formação/cursos' },
  ]

  const totalFixas = fixas.reduce((s, f) => s + (local.fixas?.[f.key] || 0), 0)
  const totalMarketing = (local.marketing || []).reduce((s, m) => s + (m.valor || 0), 0)
  const totalVariaveis = (local.variáveis || []).reduce((s, v) => s + (v.valor || 0), 0)
  const total = totalFixas + totalMarketing + totalVariaveis

  const addMarketing = () => {
    setLocal(l => ({ ...l, marketing: [...(l.marketing || []), { id: uuidv4(), tipo: '', valor: 0, descricao: '' }] }))
  }

  const save = () => {
    saveDespesasConsultorio(local)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2">
        <p className="text-xs font-medium text-dourado mb-1">Despesas fixas</p>
        {fixas.map(({ key, label }) => (
          <div key={key} className="flex items-center gap-3">
            <span className="flex-1 text-sm text-texto">{label}</span>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-xs">R$</span>
              <input
                type="number"
                className="w-28 bg-card border border-border rounded-lg pl-7 pr-2 py-1.5 text-sm text-right text-texto focus:outline-none focus:border-dourado font-mono"
                value={local.fixas?.[key] ?? 0}
                onChange={e => setLocal(l => ({ ...l, fixas: { ...l.fixas, [key]: Number(e.target.value) } }))}
              />
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-medium text-dourado">Marketing e variáveis</p>
          <Btn size="sm" variant="secondary" onClick={addMarketing}>+ Adicionar</Btn>
        </div>
        {(local.marketing || []).map((m, i) => (
          <div key={m.id} className="flex gap-2 mb-2">
            <input
              className="flex-1 bg-card border border-border rounded-lg px-3 py-1.5 text-sm text-texto focus:outline-none focus:border-dourado"
              placeholder="Descrição (ex: Google Ads)"
              value={m.descricao}
              onChange={e => {
                const novo = [...local.marketing]
                novo[i] = { ...novo[i], descricao: e.target.value }
                setLocal(l => ({ ...l, marketing: novo }))
              }}
            />
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted text-xs">R$</span>
              <input
                type="number"
                className="w-24 bg-card border border-border rounded-lg pl-6 pr-2 py-1.5 text-sm text-right text-texto focus:outline-none focus:border-dourado font-mono"
                value={m.valor}
                onChange={e => {
                  const novo = [...local.marketing]
                  novo[i] = { ...novo[i], valor: Number(e.target.value) }
                  setLocal(l => ({ ...l, marketing: novo }))
                }}
              />
            </div>
            <button
              onClick={() => setLocal(l => ({ ...l, marketing: l.marketing.filter((_, j) => j !== i) }))}
              className="text-muted hover:text-vermelho text-lg leading-none px-1"
            >×</button>
          </div>
        ))}
      </div>

      <div className="border-t border-border pt-3 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted">Total despesas consultório</p>
          <p className="font-mono text-lg text-texto">R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</p>
        </div>
        <Btn onClick={save}>Salvar</Btn>
      </div>
    </div>
  )
}

export default function TabConsultorio() {
  const { sessoes, addSessao, updateSessao, deleteSessao, config, mesAtual, calcularMes } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [editando, setEditando] = useState(null)
  const [aba, setAba] = useState('sessoes')

  const sessoesDoMes = useMemo(() =>
    sessoes.filter(s => s.data?.startsWith(mesAtual)).sort((a, b) => b.data.localeCompare(a.data)),
    [sessoes, mesAtual]
  )

  const { receitaRealizada, receitaPendente, totalDespesasConsultorio } = calcularMes()

  const inadimplencia = useMemo(() => {
    const limite = new Date()
    limite.setDate(limite.getDate() - 30)
    return sessoes.filter(s =>
      s.pagamento === 'pendente' &&
      s.status === 'realizada' &&
      new Date(s.data) < limite
    )
  }, [sessoes])

  const mesesSemReajuste = config.ultimoReajuste
    ? differenceInMonths(new Date(), parseISO(config.ultimoReajuste))
    : 99

  const sugestaoReajuste = config.honorario * (1 + (config.ipca || 5.1) / 100)

  const handleSave = (form) => {
    if (editando) {
      updateSessao(editando.id, form)
      setEditando(null)
    } else {
      addSessao(form)
      setShowForm(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl text-dourado">💼 Consultório</h1>
        {mesesSemReajuste >= 12 && (
          <Badge cor="vermelho">⚠️ Reajuste pendente</Badge>
        )}
      </div>

      {/* Sub-abas */}
      <div className="flex gap-1 bg-card rounded-xl p-1">
        {[
          { id: 'sessoes', label: 'Sessões' },
          { id: 'receita', label: 'Receita' },
          { id: 'despesas', label: 'Despesas' },
          { id: 'honorario', label: 'Honorários' },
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

      {aba === 'sessoes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">{sessoesDoMes.length} sessões em {mesAtual}</p>
            <Btn onClick={() => setShowForm(true)}>+ Sessão</Btn>
          </div>

          {sessoesDoMes.length === 0 ? (
            <Card>
              <p className="text-center text-muted py-8">Nenhuma sessão registrada neste mês</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {sessoesDoMes.map(s => (
                <Card key={s.id} className="flex items-center gap-3">
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: STATUS_CORES[s.status] || '#888' }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-texto text-sm">{s.pacienteCodigo || '—'}</span>
                      <Badge cor={s.status === 'realizada' ? 'verde' : s.status === 'falta' || s.status === 'cancelada' ? 'vermelho' : 'teal'}>
                        {s.status}
                      </Badge>
                      <Badge cor={s.pagamento === 'pago' ? 'verde' : s.pagamento === 'pendente' ? 'amarelo' : 'muted'}>
                        {s.pagamento}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted mt-0.5">
                      {s.data} · {s.forma} · R$ {(s.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Btn size="sm" variant="ghost" onClick={() => setEditando(s)}>✏️</Btn>
                    <Btn size="sm" variant="ghost" onClick={() => deleteSessao(s.id)}>🗑️</Btn>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {aba === 'receita' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <p className="text-xs text-muted mb-1">✅ Receita realizada</p>
              <p className="font-mono text-xl text-verde">R$ {receitaRealizada.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</p>
            </Card>
            <Card>
              <p className="text-xs text-muted mb-1">⏳ A receber</p>
              <p className="font-mono text-xl text-amarelo">R$ {receitaPendente.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</p>
            </Card>
          </div>
          {inadimplencia.length > 0 && (
            <Alert tipo="amarelo">
              ⚠️ {inadimplencia.length} sessão(ões) pendente há +30 dias — R$ {inadimplencia.reduce((a, s) => a + s.valor, 0).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </Alert>
          )}
          <Card>
            <p className="text-xs text-muted mb-3">Detalhamento por paciente</p>
            {Object.entries(
              sessoesDoMes.reduce((acc, s) => {
                const cod = s.pacienteCodigo || 'S/código'
                if (!acc[cod]) acc[cod] = { total: 0, pendente: 0, sessoes: 0 }
                acc[cod].sessoes++
                if (s.pagamento === 'pago' && s.status === 'realizada') acc[cod].total += s.valor || 0
                if (s.pagamento === 'pendente' && s.status === 'realizada') acc[cod].pendente += s.valor || 0
                return acc
              }, {})
            ).map(([cod, dados]) => (
              <div key={cod} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                <span className="flex-1 font-medium text-sm text-texto">{cod}</span>
                <span className="text-xs text-muted">{dados.sessoes} sessões</span>
                <span className="font-mono text-sm text-verde">R$ {dados.total.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</span>
                {dados.pendente > 0 && (
                  <span className="font-mono text-xs text-amarelo">+ R$ {dados.pendente.toLocaleString('pt-BR', { minimumFractionDigits: 0 })} pend.</span>
                )}
              </div>
            ))}
          </Card>
        </div>
      )}

      {aba === 'despesas' && (
        <Card>
          <SectionTitle>Despesas do consultório</SectionTitle>
          <DespesasConsultorioPanel />
        </Card>
      )}

      {aba === 'honorario' && (
        <div className="space-y-4">
          <Card>
            <SectionTitle icon="💰">Reajuste de honorários</SectionTitle>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-sm text-muted">Valor atual</span>
                <span className="font-mono text-dourado text-lg">R$ {config.honorario}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-sm text-muted">Último reajuste</span>
                <span className="font-mono text-texto">
                  {config.ultimoReajuste ? format(parseISO(config.ultimoReajuste), 'MM/yyyy') : 'Não informado'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-sm text-muted">Meses sem reajuste</span>
                <Badge cor={mesesSemReajuste >= 12 ? 'vermelho' : mesesSemReajuste >= 6 ? 'amarelo' : 'verde'}>
                  {mesesSemReajuste} meses
                </Badge>
              </div>
              <div className="flex items-center justify-between py-2">
                <div>
                  <span className="text-sm text-muted">Sugestão (IPCA {config.ipca}%)</span>
                  <p className="text-xs text-muted">Aplicado sobre o valor atual</p>
                </div>
                <span className="font-mono text-verde text-lg">R$ {sugestaoReajuste.toFixed(0)}</span>
              </div>
            </div>
            {mesesSemReajuste >= 12 && (
              <Alert tipo="vermelho" className="mt-3">
                🚨 Faz {mesesSemReajuste} meses sem reajustar. Considere reajustar para R$ {sugestaoReajuste.toFixed(0)} (IPCA acumulado).
              </Alert>
            )}
          </Card>
        </div>
      )}

      {/* Modal de nova sessão */}
      {showForm && (
        <Modal title="Nova sessão" onClose={() => setShowForm(false)}>
          <SessaoForm
            honorario={config.honorario}
            onSave={handleSave}
            onClose={() => setShowForm(false)}
          />
        </Modal>
      )}

      {editando && (
        <Modal title="Editar sessão" onClose={() => setEditando(null)}>
          <SessaoForm
            inicial={editando}
            honorario={config.honorario}
            onSave={handleSave}
            onClose={() => setEditando(null)}
          />
        </Modal>
      )}
    </div>
  )
}
