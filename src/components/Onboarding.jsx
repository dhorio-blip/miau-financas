import { useState } from 'react'
import { useApp } from '../context/AppContext'

const STEPS = [
  { id: 1, title: 'Bem-vinda ao Miau Finanças!', subtitle: 'Vamos configurar seu dashboard' },
  { id: 2, title: 'Situação atual', subtitle: 'Seu patrimônio de hoje' },
  { id: 3, title: 'Gastos fixos', subtitle: 'Confirme e ajuste seus valores' },
  { id: 4, title: 'Seus objetivos', subtitle: 'O que você quer conquistar' },
]

function StepIndicator({ current }) {
  return (
    <div className="flex items-center gap-2 mb-8">
      {STEPS.map((s, i) => (
        <div key={s.id} className="flex items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
              s.id <= current
                ? 'bg-dourado text-black'
                : 'bg-card border border-border text-muted'
            }`}
          >
            {s.id < current ? '✓' : s.id}
          </div>
          {i < STEPS.length - 1 && (
            <div className={`h-0.5 w-8 mx-1 ${s.id < current ? 'bg-dourado' : 'bg-border'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

export default function Onboarding() {
  const { config, setConfig, patrimonio, setPatrimonio, setOnboardingDone, DEFAULT_DESPESAS_FIXAS_PESSOAL, DEFAULT_DESPESAS_FIXAS_CONSULTORIO, registrarAtividade } = useApp()
  const [step, setStep] = useState(1)

  const [form, setForm] = useState({
    userName: config.userName,
    catName: config.catName,
  })
  const [patForm, setPatForm] = useState({ ...patrimonio })
  const [fixasPessoalForm, setFixasPessoalForm] = useState({ ...DEFAULT_DESPESAS_FIXAS_PESSOAL })
  const [fixasConsultorioForm, setFixasConsultorioForm] = useState({ ...DEFAULT_DESPESAS_FIXAS_CONSULTORIO })
  const [metasForm, setMetasForm] = useState({ ...config.metas })
  const [honorarioForm, setHonorarioForm] = useState(config.honorario)

  const next = () => setStep(s => Math.min(s + 1, 4))
  const prev = () => setStep(s => Math.max(s - 1, 1))

  const finish = () => {
    setConfig(c => ({
      ...c,
      userName: form.userName,
      catName: form.catName,
      honorario: Number(honorarioForm),
      metas: metasForm,
    }))
    setPatrimonio(patForm)
    registrarAtividade()
    setOnboardingDone(true)
  }

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-lg p-8 slide-in">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🐱</div>
          <h1 className="font-serif text-2xl text-dourado">{STEPS[step - 1].title}</h1>
          <p className="text-muted text-sm mt-1">{STEPS[step - 1].subtitle}</p>
        </div>

        <StepIndicator current={step} />

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted mb-1 block">Seu nome</label>
              <input
                className="w-full bg-card border border-border rounded-xl px-4 py-3 text-texto focus:outline-none focus:border-dourado transition-colors"
                value={form.userName}
                onChange={e => setForm(f => ({ ...f, userName: e.target.value }))}
                placeholder="Lu"
              />
            </div>
            <div>
              <label className="text-sm text-muted mb-1 block">Nome do seu gatinho virtual</label>
              <input
                className="w-full bg-card border border-border rounded-xl px-4 py-3 text-texto focus:outline-none focus:border-dourado transition-colors"
                value={form.catName}
                onChange={e => setForm(f => ({ ...f, catName: e.target.value }))}
                placeholder="Miu"
              />
            </div>
            <div>
              <label className="text-sm text-muted mb-1 block">Valor atual do honorário (R$)</label>
              <input
                type="number"
                className="w-full bg-card border border-border rounded-xl px-4 py-3 text-texto focus:outline-none focus:border-dourado transition-colors font-mono"
                value={honorarioForm}
                onChange={e => setHonorarioForm(e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            {[
              { key: 'reservaEmergencia', label: 'Reserva de emergência (Itaú DI)', desc: 'Intocável' },
              { key: 'carteiraItauDI', label: 'Itaú DI — entrada apê', desc: '' },
              { key: 'carteiraTesouroIPCA', label: 'Tesouro IPCA+', desc: 'Aposentadoria' },
              { key: 'carteiraAcoesBR', label: 'Ações Brasil (ETF)', desc: '' },
              { key: 'carteiraFIIs', label: 'FIIs Brasil', desc: '' },
              { key: 'carteiraStocksEUA', label: 'Stocks EUA (ETF)', desc: '' },
              { key: 'carteiraREITs', label: 'REITs EUA (ETF)', desc: '' },
              { key: 'carteiraBitcoin', label: 'Bitcoin (ETF)', desc: '' },
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <span className="text-sm text-texto">{label}</span>
                  {desc && <span className="text-xs text-muted ml-2">{desc}</span>}
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">R$</span>
                  <input
                    type="number"
                    className="w-32 bg-card border border-border rounded-lg pl-8 pr-3 py-2 text-texto text-sm text-right focus:outline-none focus:border-dourado font-mono"
                    value={patForm[key]}
                    onChange={e => setPatForm(p => ({ ...p, [key]: Number(e.target.value) }))}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
            <p className="text-xs text-muted mb-3">Ajuste os valores pré-carregados conforme sua realidade</p>
            {Object.entries({
              'Moradia': {
                aluguelCondominio: 'Aluguel + Condomínio',
                energia: 'Energia',
                agua: 'Água',
                internet: 'Internet',
                diarista: 'Diarista',
              },
              'Assinaturas': {
                celular: 'Celular',
                netflix: 'Netflix',
                amazon: 'Amazon Prime',
                crunchyroll: 'Crunchyroll',
                icloud: 'iCloud',
              },
              'Saúde': {
                seguroVida: 'Seguro de Vida',
                remedios: 'Remédios',
              },
              'Pets': { racao: 'Ração', sache: 'Sachê', areia: 'Areia' },
              'Carro': { gasolina: 'Gasolina', ipva: 'IPVA', seguroCarro: 'Seguro Carro' },
            }).map(([grupo, campos]) => (
              <div key={grupo}>
                <p className="text-xs font-medium text-dourado mb-1 mt-2">{grupo}</p>
                {Object.entries(campos).map(([key, label]) => (
                  <div key={key} className="flex items-center gap-2 mb-1">
                    <span className="flex-1 text-xs text-texto">{label}</span>
                    <div className="relative">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted text-xs">R$</span>
                      <input
                        type="number"
                        className="w-24 bg-card border border-border rounded-lg pl-6 pr-2 py-1.5 text-xs text-right text-texto focus:outline-none focus:border-dourado font-mono"
                        value={fixasPessoalForm[key] ?? 0}
                        onChange={e => setFixasPessoalForm(f => ({ ...f, [key]: Number(e.target.value) }))}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted mb-1 block">Meta do apartamento (R$)</label>
              <input
                type="number"
                className="w-full bg-card border border-border rounded-xl px-4 py-3 text-texto focus:outline-none focus:border-dourado font-mono"
                value={metasForm.ape?.valor || 600000}
                onChange={e => setMetasForm(m => ({ ...m, ape: { ...m.ape, valor: Number(e.target.value) } }))}
              />
            </div>
            <div>
              <label className="text-sm text-muted mb-1 block">Ano-alvo para o apê</label>
              <input
                type="number"
                className="w-full bg-card border border-border rounded-xl px-4 py-3 text-texto focus:outline-none focus:border-dourado font-mono"
                value={metasForm.ape?.ano || 2031}
                onChange={e => setMetasForm(m => ({ ...m, ape: { ...m.ape, ano: Number(e.target.value) } }))}
              />
            </div>
            <div>
              <label className="text-sm text-muted mb-1 block">Meta de investimento mensal (R$)</label>
              <input
                type="number"
                className="w-full bg-card border border-border rounded-xl px-4 py-3 text-texto focus:outline-none focus:border-dourado font-mono"
                value={metasForm.investimentoMensal || 3000}
                onChange={e => setMetasForm(m => ({ ...m, investimentoMensal: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label className="text-sm text-muted mb-1 block">Meta de provisionamento para viagens (R$)</label>
              <input
                type="number"
                className="w-full bg-card border border-border rounded-xl px-4 py-3 text-texto focus:outline-none focus:border-dourado font-mono"
                value={metasForm.viagemMensal || 2000}
                onChange={e => setMetasForm(m => ({ ...m, viagemMensal: Number(e.target.value) }))}
              />
            </div>
          </div>
        )}

        <div className="flex gap-3 mt-8">
          {step > 1 && (
            <button
              onClick={prev}
              className="flex-1 py-3 rounded-xl border border-border text-muted hover:border-dourado hover:text-texto transition-colors"
            >
              Voltar
            </button>
          )}
          {step < 4 ? (
            <button
              onClick={next}
              className="flex-1 py-3 rounded-xl bg-dourado text-black font-medium hover:opacity-90 transition-opacity"
            >
              Continuar →
            </button>
          ) : (
            <button
              onClick={finish}
              className="flex-1 py-3 rounded-xl bg-dourado text-black font-semibold hover:opacity-90 transition-opacity"
            >
              Começar! 🐱
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
