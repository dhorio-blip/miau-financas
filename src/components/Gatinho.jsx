import { useState, useEffect, useRef } from 'react'
import { useApp } from '../context/AppContext'

const ESTADOS = {
  feliz: {
    label: 'Feliz',
    desc: 'Dados inseridos hoje!',
    cor: '#6fcf97',
    bg: '#0f2a1a',
    emoji: '😸',
  },
  contente: {
    label: 'Contente',
    desc: 'Último registro: 1–3 dias',
    cor: '#7eb8a4',
    bg: '#0f1e1b',
    emoji: '😺',
  },
  entediado: {
    label: 'Entediado',
    desc: 'Faz 4–6 dias sem registrar',
    cor: '#f2c94c',
    bg: '#1e1a0a',
    emoji: '😐',
  },
  comFome: {
    label: 'Com Fome',
    desc: 'Faz 7–13 dias... e o pote tá vazio!',
    cor: '#f2994a',
    bg: '#1e1208',
    emoji: '😾',
  },
  triste: {
    label: 'Triste',
    desc: 'Faz 14–29 dias sem aparecer...',
    cor: '#56ccf2',
    bg: '#080e1a',
    emoji: '😿',
  },
  bravo: {
    label: 'BRAVO',
    desc: 'Mais de 30 dias! Isso é demais!',
    cor: '#eb5757',
    bg: '#1e0808',
    emoji: '🙀',
  },
}

function CatSVG({ estado, onClick, particles, catName }) {
  const isHappy = estado === 'feliz'
  const isAngry = estado === 'bravo'
  const isSad = estado === 'triste'
  const isHungry = estado === 'comFome'
  const isBored = estado === 'entediado'

  const eyeShape = isAngry ? 'M-5,-2 L5,2' : isSad ? 'M-5,1 C-3,-2 3,-2 5,1' : 'circle'
  const mouthUp = isHappy || estado === 'contente'

  return (
    <div
      className="relative cursor-pointer select-none"
      onClick={onClick}
      style={{ width: 140, height: 160 }}
    >
      <svg
        width="140"
        height="160"
        viewBox="0 0 140 160"
        className={isHappy ? 'cat-happy' : isBored ? 'cat-blink' : ''}
      >
        {/* Sombra */}
        <ellipse cx="70" cy="155" rx="35" ry="6" fill="rgba(0,0,0,0.3)" />

        {/* Corpo */}
        <ellipse
          cx="70"
          cy="115"
          rx="32"
          ry="36"
          fill={isAngry ? '#3a1010' : '#1e1e2e'}
          stroke={ESTADOS[estado].cor}
          strokeWidth="1.5"
        />

        {/* Patas */}
        <ellipse cx="48" cy="148" rx="14" ry="8" fill={isAngry ? '#3a1010' : '#1e1e2e'} stroke={ESTADOS[estado].cor} strokeWidth="1" />
        <ellipse cx="92" cy="148" rx="14" ry="8" fill={isAngry ? '#3a1010' : '#1e1e2e'} stroke={ESTADOS[estado].cor} strokeWidth="1" />

        {/* Rabo */}
        {isAngry ? (
          <path
            d="M102,130 Q130,100 120,80 Q110,60 125,50"
            fill="none"
            stroke={ESTADOS[estado].cor}
            strokeWidth="6"
            strokeLinecap="round"
            className="cat-wag"
          />
        ) : isSad ? (
          <path
            d="M102,135 Q115,145 105,155"
            fill="none"
            stroke={ESTADOS[estado].cor}
            strokeWidth="6"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M100,130 Q125,120 120,100 Q115,85 125,75"
            fill="none"
            stroke={ESTADOS[estado].cor}
            strokeWidth="6"
            strokeLinecap="round"
          />
        )}

        {/* Cabeça */}
        <circle
          cx="70"
          cy="72"
          r="38"
          fill={isAngry ? '#2a1010' : '#252535'}
          stroke={ESTADOS[estado].cor}
          strokeWidth="1.5"
        />

        {/* Orelhas */}
        {isAngry || isSad ? (
          <>
            <polygon points="38,42 28,18 52,30" fill={isAngry ? '#3a1010' : '#1e1e2e'} stroke={ESTADOS[estado].cor} strokeWidth="1.5" />
            <polygon points="102,42 112,18 88,30" fill={isAngry ? '#3a1010' : '#1e1e2e'} stroke={ESTADOS[estado].cor} strokeWidth="1.5" />
          </>
        ) : (
          <>
            <polygon points="40,48 32,20 56,34" fill="#252535" stroke={ESTADOS[estado].cor} strokeWidth="1.5" />
            <polygon points="100,48 108,20 84,34" fill="#252535" stroke={ESTADOS[estado].cor} strokeWidth="1.5" />
          </>
        )}

        {/* Interior orelhas */}
        <polygon points="41,44 35,25 53,34" fill={ESTADOS[estado].cor} opacity="0.3" />
        <polygon points="99,44 105,25 87,34" fill={ESTADOS[estado].cor} opacity="0.3" />

        {/* Raios se bravo */}
        {isAngry && (
          <>
            <line x1="20" y1="30" x2="10" y2="15" stroke="#f2c94c" strokeWidth="2" opacity="0.8" />
            <line x1="28" y1="20" x2="22" y2="8" stroke="#f2c94c" strokeWidth="2" opacity="0.8" />
            <line x1="115" y1="25" x2="125" y2="12" stroke="#f2c94c" strokeWidth="2" opacity="0.8" />
            <line x1="112" y1="18" x2="118" y2="5" stroke="#f2c94c" strokeWidth="2" opacity="0.8" />
          </>
        )}

        {/* Chuva se triste */}
        {isSad && (
          <>
            {[20, 35, 50, 65, 80, 95, 110].map((x, i) => (
              <line key={i} x1={x} y1={i % 2 === 0 ? 5 : 10} x2={x - 4} y2={i % 2 === 0 ? 18 : 23} stroke="#56ccf2" strokeWidth="1.5" opacity="0.4" />
            ))}
          </>
        )}

        {/* Olhos */}
        {isAngry ? (
          <>
            <line x1="52" y1="63" x2="62" y2="68" stroke={ESTADOS[estado].cor} strokeWidth="3" strokeLinecap="round" />
            <line x1="78" y1="68" x2="88" y2="63" stroke={ESTADOS[estado].cor} strokeWidth="3" strokeLinecap="round" />
          </>
        ) : isSad ? (
          <>
            <path d="M 50,67 Q 57,62 64,67" fill="none" stroke={ESTADOS[estado].cor} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 76,67 Q 83,62 90,67" fill="none" stroke={ESTADOS[estado].cor} strokeWidth="2.5" strokeLinecap="round" />
            {/* Lágrima */}
            <ellipse cx="51" cy="71" rx="2" ry="3" fill="#56ccf2" opacity="0.7" />
            <ellipse cx="89" cy="71" rx="2" ry="3" fill="#56ccf2" opacity="0.7" />
          </>
        ) : isHappy ? (
          <>
            <path d="M 50,70 Q 57,62 64,70" fill={ESTADOS[estado].cor} stroke={ESTADOS[estado].cor} strokeWidth="1" />
            <path d="M 76,70 Q 83,62 90,70" fill={ESTADOS[estado].cor} stroke={ESTADOS[estado].cor} strokeWidth="1" />
            {/* Estrelinhas */}
            <text x="54" y="68" fontSize="10" textAnchor="middle">✨</text>
            <text x="83" y="68" fontSize="10" textAnchor="middle">✨</text>
          </>
        ) : (
          <>
            <circle cx="57" cy="68" r="7" fill="#0f0f0f" />
            <circle cx="83" cy="68" r="7" fill="#0f0f0f" />
            <circle cx="57" cy="68" r="5" fill={ESTADOS[estado].cor} opacity="0.9" />
            <circle cx="83" cy="68" r="5" fill={ESTADOS[estado].cor} opacity="0.9" />
            <circle cx="59" cy="66" r="1.5" fill="white" opacity="0.8" />
            <circle cx="85" cy="66" r="1.5" fill="white" opacity="0.8" />
          </>
        )}

        {/* Bigodes */}
        <line x1="32" y1="80" x2="60" y2="82" stroke={ESTADOS[estado].cor} strokeWidth="1.5" opacity="0.6" strokeLinecap="round" />
        <line x1="32" y1="86" x2="60" y2="85" stroke={ESTADOS[estado].cor} strokeWidth="1.5" opacity="0.6" strokeLinecap="round" />
        <line x1="80" y1="82" x2="108" y2="80" stroke={ESTADOS[estado].cor} strokeWidth="1.5" opacity="0.6" strokeLinecap="round" />
        <line x1="80" y1="85" x2="108" y2="86" stroke={ESTADOS[estado].cor} strokeWidth="1.5" opacity="0.6" strokeLinecap="round" />

        {/* Nariz */}
        <polygon points="70,78 66,83 74,83" fill={ESTADOS[estado].cor} opacity="0.8" />

        {/* Boca */}
        {isAngry ? (
          <path d="M 64,88 L 70,84 L 76,88" fill="none" stroke={ESTADOS[estado].cor} strokeWidth="2" strokeLinecap="round" />
        ) : isBored ? (
          <line x1="64" y1="89" x2="76" y2="89" stroke={ESTADOS[estado].cor} strokeWidth="2" strokeLinecap="round" />
        ) : mouthUp ? (
          <path d="M 63,87 Q 70,94 77,87" fill="none" stroke={ESTADOS[estado].cor} strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path d="M 63,91 Q 70,86 77,91" fill="none" stroke={ESTADOS[estado].cor} strokeWidth="2" strokeLinecap="round" />
        )}

        {/* Bochecha fofa */}
        <circle cx="45" cy="82" r="10" fill={ESTADOS[estado].cor} opacity="0.08" />
        <circle cx="95" cy="82" r="10" fill={ESTADOS[estado].cor} opacity="0.08" />

        {/* Pote vazio se com fome */}
        {isHungry && (
          <g transform="translate(50, 120)">
            <ellipse cx="20" cy="22" rx="18" ry="5" fill="#2a1a0a" stroke="#f2994a" strokeWidth="1" />
            <path d="M4,8 Q4,22 20,22 Q36,22 36,8" fill="#1a0e05" stroke="#f2994a" strokeWidth="1" />
            <ellipse cx="20" cy="8" rx="16" ry="4" fill="#2a1a0a" stroke="#f2994a" strokeWidth="1" />
            <text x="12" y="17" fontSize="8" fill="#f2994a" opacity="0.6">VAZIO</text>
          </g>
        )}
      </svg>

      {/* Partículas */}
      {particles.map(p => (
        <div
          key={p.id}
          className={p.type === 'heart' ? 'heart-particle' : 'star-particle'}
          style={{
            left: p.x,
            top: p.y,
            fontSize: p.size,
          }}
        >
          {p.type === 'heart' ? '❤️' : '⭐'}
        </div>
      ))}
    </div>
  )
}

export default function Gatinho({ className = '' }) {
  const { estadoGatinho, diasSemRegistro, config } = useApp()
  const [particles, setParticles] = useState([])
  const particleId = useRef(0)

  const estado = estadoGatinho()
  const info = ESTADOS[estado]
  const dias = diasSemRegistro()

  const handleClick = () => {
    const novosParticles = Array.from({ length: 6 }, (_, i) => ({
      id: particleId.current++,
      x: 20 + Math.random() * 90,
      y: 20 + Math.random() * 80,
      size: `${12 + Math.random() * 10}px`,
      type: estado === 'feliz' ? 'heart' : 'star',
    }))
    setParticles(prev => [...prev, ...novosParticles])
    setTimeout(() => {
      setParticles(prev => prev.filter(p => !novosParticles.find(n => n.id === p.id)))
    }, 1000)
  }

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <div
        className="relative flex flex-col items-center p-5 rounded-2xl border transition-all duration-500"
        style={{
          background: info.bg,
          borderColor: info.cor + '40',
          boxShadow: `0 0 30px ${info.cor}15`,
        }}
      >
        <CatSVG
          estado={estado}
          onClick={handleClick}
          particles={particles}
          catName={config.catName}
        />

        <p className="font-serif text-lg mt-2" style={{ color: info.cor }}>
          {config.catName}
        </p>

        <div
          className="flex items-center gap-2 mt-1 px-3 py-1 rounded-full text-xs font-medium"
          style={{ background: info.cor + '20', color: info.cor }}
        >
          <span>{info.emoji}</span>
          <span>{info.label}</span>
        </div>

        <p className="text-xs text-muted mt-1 text-center max-w-[160px]">{info.desc}</p>

        {dias > 0 && dias < 999 && (
          <p className="text-xs mt-1" style={{ color: info.cor + 'aa' }}>
            {dias} dia{dias !== 1 ? 's' : ''} sem registrar
          </p>
        )}

        {estado === 'feliz' && (
          <div className="flex items-center gap-1 mt-2 text-xs text-verde">
            <span>🔥</span>
            <span>Registrou hoje!</span>
          </div>
        )}
      </div>
    </div>
  )
}
