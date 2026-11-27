import { useId, type ReactNode } from 'react'

// Scudo araldico usato al posto dei classici riquadri arrotondati per le icone.
// "stitched" aggiunge la cucitura tratteggiata, come una toppa della divisa.

type Tono = 'arma' | 'oro' | 'notte' | 'verde'

const TONI: Record<Tono, { a: string; b: string; rim: string; ink: string }> = {
  arma: { a: '#e23a52', b: '#7a0c1f', rim: 'rgba(236,214,138,0.75)', ink: '#ffffff' },
  oro: { a: '#f1dc93', b: '#a6831a', rim: 'rgba(255,248,220,0.9)', ink: '#060d1e' },
  notte: { a: '#2b4478', b: '#0a152d', rim: 'rgba(199,204,214,0.55)', ink: '#ecd68a' },
  verde: { a: '#1fbf7a', b: '#0b5a3a', rim: 'rgba(199,204,214,0.6)', ink: '#ffffff' },
}

const SCUDO = 'M4 3 H44 V25 C44 39 35 47.5 24 51 C13 47.5 4 39 4 25 Z'
const CUCITURA = 'M8.5 7.5 H39.5 V25 C39.5 36.4 32.3 43.2 24 46.3 C15.7 43.2 8.5 36.4 8.5 25 Z'

export function Emblema({ children, size = 48, tono = 'arma', stitched = false, className = '' }: { children?: ReactNode; size?: number; tono?: Tono; stitched?: boolean; className?: string }) {
  const id = useId().replace(/:/g, '')
  const t = TONI[tono]
  return (
    <span className={`relative inline-grid shrink-0 place-items-center ${className}`} style={{ width: size, height: size * 1.125, color: t.ink }}>
      <svg viewBox="0 0 48 54" className="absolute inset-0 h-full w-full md:drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]" aria-hidden>
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor={t.a} />
            <stop offset="1" stopColor={t.b} />
          </linearGradient>
        </defs>
        <path d={SCUDO} fill={`url(#g${id})`} stroke={t.rim} strokeWidth={1.4} />
        <path d="M5 4 H43 V13 H5 Z" fill="#ffffff" opacity={0.09} />
        <path d="M5 13.6 H43" stroke="#ffffff" strokeOpacity={0.18} strokeWidth={0.8} />
        {stitched && <path d={CUCITURA} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={0.9} strokeDasharray="2.2 1.7" />}
      </svg>
      <span className="relative -mt-[14%] grid place-items-center">{children}</span>
    </span>
  )
}

/** Toppa da reparto: scudo grande con cucitura, icona e sigla ricamata. */
export function Toppa({ sigla, icon, size = 120 }: { sigla: string; icon: ReactNode; size?: number }) {
  const id = useId().replace(/:/g, '')
  return (
    <div className="relative" style={{ width: size, height: size * 1.125 }}>
      <svg viewBox="0 0 48 54" className="absolute inset-0 h-full w-full md:drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)]" role="img" aria-label={`Toppa ${sigla}`}>
        <defs>
          <linearGradient id={`t${id}`} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#13275a" />
            <stop offset="1" stopColor="#060d1e" />
          </linearGradient>
          <pattern id={`p${id}`} width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="0.5" height="1.6" fill="#ffffff" opacity="0.05" />
          </pattern>
        </defs>
        <path d={SCUDO} fill={`url(#t${id})`} stroke="#c9a227" strokeWidth={2} />
        <path d={SCUDO} fill={`url(#p${id})`} />
        <path d="M4.8 3.8 H43.2 V14.5 H4.8 Z" fill="#b5142e" />
        <path d="M4.8 14.5 H43.2" stroke="#ecd68a" strokeWidth={0.7} />
        <path d={CUCITURA} fill="none" stroke="rgba(236,214,138,0.7)" strokeWidth={0.7} strokeDasharray="1.6 1.2" />
        <text x="24" y="10.6" textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={700} fontSize={3.3} letterSpacing="0.6" fill="#ffffff" opacity={0.92}>
          CARABINIERI
        </text>
        <text x="24" y="40.5" textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={600} fontSize={sigla.length > 7 ? 4.8 : 6.2} letterSpacing="0.4" fill="#ffffff">
          {sigla}
        </text>
      </svg>
      <div className="absolute inset-x-0 grid place-items-center text-oro-300" style={{ top: '34%' }}>
        {icon}
      </div>
    </div>
  )
}
