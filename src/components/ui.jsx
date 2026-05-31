// Componentes UI reutilizáveis

export function Card({ children, className = '', style }) {
  return (
    <div
      className={`bg-card border border-border rounded-2xl p-4 ${className}`}
      style={style}
    >
      {children}
    </div>
  )
}

export function Badge({ children, cor = 'dourado', className = '' }) {
  const cores = {
    dourado: 'bg-dourado/20 text-dourado',
    verde: 'bg-verde/20 text-verde',
    amarelo: 'bg-amarelo/20 text-amarelo',
    vermelho: 'bg-vermelho/20 text-vermelho',
    teal: 'bg-teal/20 text-teal',
    muted: 'bg-border text-muted',
  }
  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${cores[cor] || cores.muted} ${className}`}>
      {children}
    </span>
  )
}

export function ProgressBar({ value, max, cor = '#c8a96e', height = 8, label, showPercent = true }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0
  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="flex justify-between text-xs text-muted mb-1">
          {label && <span>{label}</span>}
          {showPercent && <span style={{ color: cor }}>{pct.toFixed(0)}%</span>}
        </div>
      )}
      <div className="w-full rounded-full overflow-hidden" style={{ height, background: '#2a2a2a' }}>
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: cor }}
        />
      </div>
    </div>
  )
}

export function Valor({ valor, prefix = 'R$', className = '', negativo = false }) {
  const cor = negativo && valor < 0 ? 'text-vermelho' : negativo && valor > 0 ? 'text-verde' : ''
  return (
    <span className={`font-mono ${cor} ${className}`}>
      {prefix} {Math.abs(valor).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </span>
  )
}

export function SectionTitle({ children, icon, className = '' }) {
  return (
    <h2 className={`font-serif text-lg text-dourado flex items-center gap-2 mb-4 ${className}`}>
      {icon && <span>{icon}</span>}
      {children}
    </h2>
  )
}

export function Alert({ tipo = 'amarelo', children, className = '' }) {
  const estilos = {
    amarelo: 'bg-amarelo/10 border-amarelo/30 text-amarelo',
    vermelho: 'bg-vermelho/10 border-vermelho/30 text-vermelho',
    verde: 'bg-verde/10 border-verde/30 text-verde',
    teal: 'bg-teal/10 border-teal/30 text-teal',
  }
  return (
    <div className={`border rounded-xl px-4 py-3 text-sm ${estilos[tipo]} ${className}`}>
      {children}
    </div>
  )
}

export function Btn({ children, onClick, variant = 'primary', size = 'md', className = '', disabled = false, type = 'button' }) {
  const variants = {
    primary: 'bg-dourado text-black hover:opacity-90',
    secondary: 'bg-card border border-border text-texto hover:border-dourado',
    ghost: 'text-muted hover:text-texto',
    danger: 'bg-vermelho/20 text-vermelho border border-vermelho/30 hover:bg-vermelho/30',
    teal: 'bg-teal/20 text-teal border border-teal/30 hover:bg-teal/30',
  }
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2 text-sm rounded-xl',
    lg: 'px-6 py-3 text-base rounded-xl',
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`font-medium transition-all ${variants[variant]} ${sizes[size]} ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
    >
      {children}
    </button>
  )
}

export function Input({ label, value, onChange, type = 'text', prefix, suffix, placeholder, className = '', small = false }) {
  return (
    <div className={className}>
      {label && <label className="text-xs text-muted mb-1 block">{label}</label>}
      <div className="relative flex items-center">
        {prefix && <span className="absolute left-3 text-muted text-sm">{prefix}</span>}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full bg-card border border-border rounded-xl text-texto focus:outline-none focus:border-dourado transition-colors font-mono ${
            prefix ? 'pl-8' : 'pl-4'
          } ${suffix ? 'pr-8' : 'pr-4'} ${small ? 'py-1.5 text-sm' : 'py-2.5'}`}
        />
        {suffix && <span className="absolute right-3 text-muted text-sm">{suffix}</span>}
      </div>
    </div>
  )
}

export function Select({ label, value, onChange, options, className = '' }) {
  return (
    <div className={className}>
      {label && <label className="text-xs text-muted mb-1 block">{label}</label>}
      <select
        value={value}
        onChange={onChange}
        className="w-full bg-card border border-border rounded-xl px-4 py-2.5 text-texto text-sm focus:outline-none focus:border-dourado transition-colors cursor-pointer"
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

export function Modal({ title, children, onClose, width = 'max-w-lg' }) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className={`bg-surface border border-border rounded-2xl w-full ${width} p-6 slide-in`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-serif text-lg text-dourado">{title}</h3>
          <button onClick={onClose} className="text-muted hover:text-texto text-xl leading-none">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Semaforo({ valor, limiteVermelho = 0, limiteAmarelo = 3000 }) {
  const cor = valor < limiteVermelho ? '#eb5757' : valor < limiteAmarelo ? '#f2c94c' : '#6fcf97'
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-2.5 h-2.5 rounded-full" style={{ background: cor, boxShadow: `0 0 6px ${cor}` }} />
      <span style={{ color: cor }} className="font-mono text-sm">
        R$ {valor.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
      </span>
    </div>
  )
}
