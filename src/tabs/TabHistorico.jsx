import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { Card, SectionTitle } from '../components/ui'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { format, subMonths } from 'date-fns'

const TOOLTIP_STYLE = {
  backgroundColor: '#1e1e1e',
  border: '1px solid #2a2a2a',
  borderRadius: 12,
  color: '#e8e4dc',
  fontSize: 12,
  fontFamily: 'DM Mono, monospace',
}

function BRL(v) {
  return `R$ ${Math.round(v).toLocaleString('pt-BR')}`
}

export default function TabHistorico() {
  const { sessoes, despesasPessoais, despesasConsultorio, aportes, calcularMes } = useApp()

  const meses = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const d = subMonths(new Date(), 11 - i)
      return format(d, 'yyyy-MM')
    })
  }, [])

  const dadosMeses = useMemo(() => {
    return meses.map(mes => {
      const {
        receitaRealizada, receitaBruta, totalDespesasConsultorio,
        totalDespesasPessoal, saldoDisponivel, sessoesMes, ocupacao,
      } = calcularMes(mes)

      const aporteMes = aportes.find(a => a.mes === mes)
      const totalAporte = aporteMes
        ? (aporteMes.aporteItauDI || 0) + (aporteMes.aporteTesouro || 0) +
          (aporteMes.aporteAcoes || 0) + (aporteMes.aporteFIIs || 0) +
          (aporteMes.aporteStocksEUA || 0) + (aporteMes.aporteREITs || 0) +
          (aporteMes.aporteBitcoin || 0)
        : 0

      return {
        mes,
        label: format(new Date(mes + '-01'), 'MM/yy'),
        receita: receitaRealizada,
        despesas: totalDespesasConsultorio + totalDespesasPessoal,
        despesasConsultorio: totalDespesasConsultorio,
        despesasPessoal: totalDespesasPessoal,
        saldo: saldoDisponivel,
        aporte: totalAporte,
        sessoes: sessoesMes,
        ocupacao: Math.round(ocupacao),
      }
    })
  }, [meses, calcularMes, aportes])

  // Ticket médio
  const ticketMedio = useMemo(() => {
    return meses.map(mes => {
      const sessoesM = sessoes.filter(s => s.data?.startsWith(mes) && s.status === 'realizada')
      const media = sessoesM.length > 0
        ? sessoesM.reduce((a, s) => a + (s.valor || 0), 0) / sessoesM.length
        : 0
      return {
        label: format(new Date(mes + '-01'), 'MM/yy'),
        media: Math.round(media),
      }
    })
  }, [meses, sessoes])

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl text-dourado">📈 Histórico</h1>

      {/* Receita vs Despesas */}
      <Card>
        <SectionTitle icon="💰">Receita vs Despesas (12 meses)</SectionTitle>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={dadosMeses} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
            <XAxis dataKey="label" tick={{ fill: '#888', fontSize: 11 }} />
            <YAxis tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`} tick={{ fill: '#888', fontSize: 11 }} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(value) => [BRL(value)]}
            />
            <Legend
              wrapperStyle={{ fontSize: 12, color: '#888' }}
            />
            <Bar dataKey="receita" fill="#6fcf97" name="Receita" radius={[4, 4, 0, 0]} />
            <Bar dataKey="despesas" fill="#eb5757" name="Despesas" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Saldo livre */}
      <Card>
        <SectionTitle icon="💚">Saldo livre mês a mês</SectionTitle>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={dadosMeses} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
            <XAxis dataKey="label" tick={{ fill: '#888', fontSize: 11 }} />
            <YAxis tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`} tick={{ fill: '#888', fontSize: 11 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [BRL(v), 'Saldo']} />
            <Line
              type="monotone"
              dataKey="saldo"
              stroke="#c8a96e"
              strokeWidth={2}
              dot={{ fill: '#c8a96e', r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Aportes */}
      <Card>
        <SectionTitle icon="📥">Aportes mensais</SectionTitle>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={dadosMeses} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
            <XAxis dataKey="label" tick={{ fill: '#888', fontSize: 11 }} />
            <YAxis tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`} tick={{ fill: '#888', fontSize: 11 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [BRL(v), 'Aporte']} />
            <Bar dataKey="aporte" fill="#c8a96e" name="Aporte" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Ocupação */}
      <Card>
        <SectionTitle icon="📅">Ocupação do consultório (%)</SectionTitle>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={dadosMeses} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
            <XAxis dataKey="label" tick={{ fill: '#888', fontSize: 11 }} />
            <YAxis domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fill: '#888', fontSize: 11 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [`${v}%`, 'Ocupação']} />
            <Line
              type="monotone"
              dataKey="ocupacao"
              stroke="#7eb8a4"
              strokeWidth={2}
              dot={{ fill: '#7eb8a4', r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Ticket médio */}
      <Card>
        <SectionTitle icon="💳">Honorário médio por sessão</SectionTitle>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={ticketMedio} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
            <XAxis dataKey="label" tick={{ fill: '#888', fontSize: 11 }} />
            <YAxis tickFormatter={v => `R$${v}`} tick={{ fill: '#888', fontSize: 11 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [BRL(v), 'Média']} />
            <Line
              type="monotone"
              dataKey="media"
              stroke="#f2c94c"
              strokeWidth={2}
              dot={{ fill: '#f2c94c', r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Tabela resumo */}
      <Card>
        <SectionTitle icon="📋">Resumo mensal</SectionTitle>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 text-xs text-muted font-medium">Mês</th>
                <th className="text-right py-2 text-xs text-muted font-medium">Receita</th>
                <th className="text-right py-2 text-xs text-muted font-medium">Despesas</th>
                <th className="text-right py-2 text-xs text-muted font-medium">Saldo</th>
                <th className="text-right py-2 text-xs text-muted font-medium">Aporte</th>
              </tr>
            </thead>
            <tbody>
              {dadosMeses.slice().reverse().map(d => (
                <tr key={d.mes} className="border-b border-border/50 hover:bg-card/50 transition-colors">
                  <td className="py-2 font-mono text-xs text-muted">{d.label}</td>
                  <td className="py-2 font-mono text-xs text-verde text-right">{BRL(d.receita)}</td>
                  <td className="py-2 font-mono text-xs text-vermelho text-right">{BRL(d.despesas)}</td>
                  <td className={`py-2 font-mono text-xs text-right ${d.saldo >= 0 ? 'text-dourado' : 'text-vermelho'}`}>
                    {BRL(d.saldo)}
                  </td>
                  <td className="py-2 font-mono text-xs text-teal text-right">{BRL(d.aporte)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
