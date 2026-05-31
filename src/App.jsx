import { useState } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import Onboarding from './components/Onboarding'
import TabInicio from './tabs/TabInicio'
import TabConsultorio from './tabs/TabConsultorio'
import TabPessoal from './tabs/TabPessoal'
import TabInvestimentos from './tabs/TabInvestimentos'
import TabHistorico from './tabs/TabHistorico'

const TABS = [
  { id: 'inicio', label: 'Início', icon: '🐱' },
  { id: 'consultorio', label: 'Consultório', icon: '💼' },
  { id: 'pessoal', label: 'Pessoal', icon: '🏠' },
  { id: 'investimentos', label: 'Investimentos', icon: '💰' },
  { id: 'historico', label: 'Histórico', icon: '📈' },
]

function AppInner() {
  const { onboardingDone, config } = useApp()
  const [activeTab, setActiveTab] = useState('inicio')

  if (!onboardingDone) return <Onboarding />

  const renderTab = () => {
    switch (activeTab) {
      case 'inicio': return <TabInicio />
      case 'consultorio': return <TabConsultorio />
      case 'pessoal': return <TabPessoal />
      case 'investimentos': return <TabInvestimentos />
      case 'historico': return <TabHistorico />
      default: return <TabInicio />
    }
  }

  return (
    <div className="flex flex-col min-h-screen" style={{ background: '#0f0f0f' }}>
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4 border-b sticky top-0 z-40"
        style={{ background: '#0f0f0f', borderColor: '#2a2a2a' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-2xl">🐱</span>
          <span className="font-serif text-lg" style={{ color: '#c8a96e' }}>Miau Finanças</span>
        </div>
        <p className="text-xs" style={{ color: '#888' }}>
          Olá, {config.userName} ✨
        </p>
      </header>

      {/* Conteúdo */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 pb-28">
        {renderTab()}
      </main>

      {/* Bottom nav */}
      <nav
        className="fixed bottom-0 left-0 right-0 border-t z-40"
        style={{ background: '#0f0f0f', borderColor: '#2a2a2a' }}
      >
        <div className="max-w-2xl mx-auto flex">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-3 transition-all ${
                activeTab === tab.id ? 'text-dourado' : 'text-muted hover:text-texto'
              }`}
            >
              <span className="text-lg leading-none">{tab.icon}</span>
              <span className="text-xs font-medium">{tab.label}</span>
              {activeTab === tab.id && (
                <span
                  className="block h-0.5 w-6 rounded-full mt-0.5"
                  style={{ background: '#c8a96e' }}
                />
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  )
}
