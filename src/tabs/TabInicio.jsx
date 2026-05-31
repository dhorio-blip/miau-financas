import { useApp } from '../context/AppContext'
import Gatinho from '../components/Gatinho'
import { Card, Badge, ProgressBar, Semaforo, Alert } from '../components/ui'
import { differenceInMonths, parseISO } from 'date-fns'

function ResumoCard({ titulo, valor, sub, cor, icon, extra }) {
  return (
    <Card className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted">{icon} {titulo}</span>
        {extra}
      </div>
      <span className="font-mono text-lg font-medium" style={{ color: cor || '#e8e4dc' }}>
        R$ {Math.abs(valor).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
      </span>
      {sub && <span className="text-xs text-muted">{sub}</span>}
    </Card>
  )
}

export default function TabInicio() {
  const { config, calcularMes, patrimonio, mesAtual, estadoGatinho } = useApp()

  const {
    receitaRealizada, receitaBruta, receitaPendente,
    totalDespesasConsultorio, totalDespesasPessoal,
    receitaLiquida, saldoDisponivel,
    sessoesMes, slotsTotal, ocupacao,
  } = calcularMes()

  const estado = estadoGatinho()

  // Alerta de reajuste
  const mesesSemReajuste = config.ultimoReajuste
    ? differenceInMonths(new Date(), parseISO(config.ultimoReajuste))
    : 99

  const receitaProjetada = config.slotsPorDia * config.diasAtendimento.length * 4 * config.honorario

  const totalPatrimonio = Object.values(patrimonio).reduce((a, b) => a + (b || 0), 0)
  const carteiraInvestida = totalPatrimonio - patrimonio.reservaEmergencia
  const entradaApeAtual = patrimonio.carteiraItauDI
  const metaEntrada = (config.metas?.ape?.valor || 600000) * (config.metas?.ape?.entrada || 0.2)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl text-dourado">Olá, {config.userName}! 👋</h1>
          <p className="text-muted text-sm mt-0.5">
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        {mesesSemReajuste >= 12 && (
          <Badge cor="vermelho">⚠️ Reajuste pendente ({mesesSemReajuste}m)</Badge>
        )}
        {mesesSemReajuste >= 6 && mesesSemReajuste < 12 && (
          <Badge cor="amarelo">⏰ Considere reajuste ({mesesSemReajuste}m)</Badge>
        )}
      </div>

      {/* Alertas */}
      {saldoDisponivel < 0 && (
        <Alert tipo="vermelho">
          🚨 Houston, temos um problema — saldo negativo de R$ {Math.abs(saldoDisponivel).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
        </Alert>
      )}
      {saldoDisponivel >= 0 && saldoDisponivel < 3000 && (
        <Alert tipo="amarelo">
          ⚠️ Saldo disponível baixo — considere ajustar as alocações
        </Alert>
      )}
      {sessoesMes > 0 && sessoesMes < 22 && (
        <Alert tipo="teal">
          📅 Ei, tem slots vagos! {sessoesMes} de {slotsTotal} sessões preenchidas
        </Alert>
      )}

      {/* Layout principal */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Gatinho */}
        <div className="flex flex-col items-center gap-4">
          <Gatinho />
          {estado === 'feliz' || estado === 'contente' ? (
            <p className="text-xs text-center text-muted max-w-[160px]">
              Continue registrando para manter {config.catName} feliz! 🐾
            </p>
          ) : (
            <p className="text-xs text-center text-muted max-w-[160px]">
              Registre algo para animar {config.catName}!
            </p>
          )}
        </div>

        {/* Cards resumo */}
        <div className="flex-1 grid grid-cols-2 gap-3">
          <Card>
            <p className="text-xs text-muted mb-1">💰 Receita do mês</p>
            <p className="font-mono text-xl text-verde">
              R$ {receitaRealizada.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </p>
            {receitaPendente > 0 && (
              <p className="text-xs text-amarelo mt-0.5">+ R$ {receitaPendente.toLocaleString('pt-BR', { minimumFractionDigits: 0 })} pendente</p>
            )}
            <div className="mt-2">
              <ProgressBar
                value={receitaRealizada}
                max={receitaProjetada}
                cor="#6fcf97"
                showPercent={false}
              />
              <p className="text-xs text-muted mt-1">Meta: R$ {receitaProjetada.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</p>
            </div>
          </Card>

          <Card>
            <p className="text-xs text-muted mb-1">📊 Despesas totais</p>
            <p className="font-mono text-xl text-texto">
              R$ {(totalDespesasConsultorio + totalDespesasPessoal).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </p>
            <p className="text-xs text-muted mt-0.5">
              Consultório: R$ {totalDespesasConsultorio.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </p>
            <p className="text-xs text-muted">
              Pessoal: R$ {totalDespesasPessoal.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </p>
          </Card>

          <Card>
            <p className="text-xs text-muted mb-2">💚 Saldo livre</p>
            <Semaforo valor={saldoDisponivel} />
            <p className="text-xs text-muted mt-1">Após todas as despesas</p>
          </Card>

          <Card>
            <p className="text-xs text-muted mb-1">🏠 Meta apartamento</p>
            <p className="font-mono text-sm text-dourado">
              R$ {entradaApeAtual.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </p>
            <div className="mt-2">
              <ProgressBar
                value={entradaApeAtual}
                max={metaEntrada}
                cor="#c8a96e"
                showPercent={false}
              />
              <p className="text-xs text-muted mt-1">
                Meta entrada: R$ {metaEntrada.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
              </p>
            </div>
          </Card>

          <Card className="col-span-2">
            <p className="text-xs text-muted mb-2">📅 Ocupação do consultório</p>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <ProgressBar
                  value={sessoesMes}
                  max={slotsTotal}
                  cor={ocupacao >= 80 ? '#6fcf97' : ocupacao >= 50 ? '#f2c94c' : '#eb5757'}
                  showPercent={false}
                />
              </div>
              <span className="font-mono text-sm text-texto whitespace-nowrap">
                {sessoesMes}/{slotsTotal} slots
              </span>
              <Badge cor={ocupacao >= 80 ? 'verde' : ocupacao >= 50 ? 'amarelo' : 'vermelho'}>
                {ocupacao.toFixed(0)}%
              </Badge>
            </div>
          </Card>
        </div>
      </div>

      {/* Patrimônio */}
      <Card>
        <p className="text-xs text-muted mb-3">💼 Patrimônio total</p>
        <div className="flex items-end gap-4 flex-wrap">
          <div>
            <p className="font-mono text-2xl text-dourado">
              R$ {totalPatrimonio.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </p>
            <p className="text-xs text-muted mt-0.5">Patrimônio total</p>
          </div>
          <div className="h-10 w-px bg-border" />
          <div>
            <p className="font-mono text-lg text-teal">
              R$ {patrimonio.reservaEmergencia.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </p>
            <p className="text-xs text-muted mt-0.5">Reserva emergência</p>
          </div>
          <div className="h-10 w-px bg-border" />
          <div>
            <p className="font-mono text-lg text-texto">
              R$ {carteiraInvestida.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </p>
            <p className="text-xs text-muted mt-0.5">Carteira investida</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
