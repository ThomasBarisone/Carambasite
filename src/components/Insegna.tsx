// Controspallina disegnata in SVG per ogni grado (ispirata alle insegne dell'Arma).
// Codici: plain · chev-red-N[-star] · chev-silver-N[-star] · am · bar-N[-red] · lgt · lgt-cs · star-N · tower-N · gen-N · gen-cg

export const INSEGNE: { id: string; nome: string }[] = [
  { id: 'plain', nome: 'Semplice' },
  { id: 'chev-red-1', nome: '1 gallone rosso' },
  { id: 'chev-red-2', nome: '2 galloni rossi' },
  { id: 'chev-red-3', nome: '3 galloni rossi' },
  { id: 'chev-red-3-star', nome: '3 galloni rossi + stella' },
  { id: 'chev-silver-1', nome: '1 gallone argento' },
  { id: 'chev-silver-2', nome: '2 galloni argento' },
  { id: 'chev-silver-3', nome: '3 galloni argento' },
  { id: 'chev-silver-3-star', nome: '3 galloni argento + stella' },
  { id: 'am', nome: 'Allievo Maresciallo (AM)' },
  { id: 'bar-1', nome: '1 barretta' },
  { id: 'bar-2', nome: '2 barrette' },
  { id: 'bar-3', nome: '3 barrette' },
  { id: 'bar-3-red', nome: '3 barrette su rosso' },
  { id: 'lgt', nome: 'Riquadro con stella' },
  { id: 'lgt-cs', nome: 'Riquadro rosso con 2 stelle' },
  { id: 'star-1', nome: '1 stella' },
  { id: 'star-2', nome: '2 stelle' },
  { id: 'star-3', nome: '3 stelle' },
  { id: 'tower-1', nome: 'Torre + 1 stella' },
  { id: 'tower-2', nome: 'Torre + 2 stelle' },
  { id: 'tower-3', nome: 'Torre + 3 stelle' },
  { id: 'gen-1', nome: 'Greca + 1 stella' },
  { id: 'gen-2', nome: 'Greca + 2 stelle' },
  { id: 'gen-cg', nome: 'Comandante Generale' },
]

const SILVER = '#dfe3ea'
const RED = '#d4203c'
const GOLD = '#d9b44a'

function star(cx: number, cy: number, r: number) {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 === 0 ? r : r * 0.42
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(' ')
}

function Chevrons({ n, color, width }: { n: number; color: string; width: number }) {
  return (
    <g fill="none" strokeLinecap="square" strokeLinejoin="miter">
      {Array.from({ length: n }).map((_, i) => {
        const y = 60 + i * 13
        return (
          <g key={i}>
            <polyline points={`14,${y} 30,${y + 13} 46,${y}`} stroke="#000" strokeWidth={width + 2} opacity={0.5} />
            <polyline points={`14,${y} 30,${y + 13} 46,${y}`} stroke={color} strokeWidth={width} />
          </g>
        )
      })}
    </g>
  )
}

function Stars({ n, startY = 98, gap = 17, r = 7, color = SILVER }: { n: number; startY?: number; gap?: number; r?: number; color?: string }) {
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => (
        <polygon key={i} points={star(30, startY - i * gap, r)} fill={color} stroke="#000" strokeOpacity={0.35} strokeWidth={0.6} />
      ))}
    </g>
  )
}

function Tower({ y = 100 }: { y?: number }) {
  // corona turrita stilizzata
  return (
    <g fill={SILVER} stroke="#000" strokeOpacity={0.3} strokeWidth={0.6}>
      <path d={`M16 ${y + 8} L16 ${y - 2} L20 ${y - 2} L20 ${y + 1} L24 ${y + 1} L24 ${y - 4} L28 ${y - 4} L28 ${y + 1} L32 ${y + 1} L32 ${y - 4} L36 ${y - 4} L36 ${y + 1} L40 ${y + 1} L40 ${y - 2} L44 ${y - 2} L44 ${y + 8} Z`} />
      <rect x={14} y={y + 8} width={32} height={3} rx={1} />
    </g>
  )
}

function Greca({ y = 104 }: { y?: number }) {
  const d: string[] = []
  for (let x = 12; x < 48; x += 6) d.push(`L${x} ${y} L${x} ${y - 5} L${x + 3} ${y - 5} L${x + 3} ${y}`)
  return (
    <g>
      <path d={`M10 ${y} ${d.join(' ')} L48 ${y}`} fill="none" stroke={SILVER} strokeWidth={1.6} />
      <rect x={10} y={y + 2} width={40} height={2.4} fill={SILVER} />
    </g>
  )
}

function Bars({ n, red }: { n: number; red?: boolean }) {
  return (
    <g>
      {red && <rect x={11} y={82 - (n - 1) * 9} width={38} height={n * 9 + 9} rx={2} fill={RED} opacity={0.9} />}
      {Array.from({ length: n }).map((_, i) => (
        <rect key={i} x={14} y={94 - i * 9} width={32} height={4.5} rx={1} fill={SILVER} stroke="#000" strokeOpacity={0.3} strokeWidth={0.5} />
      ))}
    </g>
  )
}

function Content({ code }: { code: string }) {
  const m = code.match(/^(chev-red|chev-silver|bar|star|tower|gen)-(\d)(-star|-red)?$/)
  if (code === 'am')
    return (
      <text x={30} y={86} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={19} fill={GOLD}>
        AM
      </text>
    )
  if (code === 'lgt')
    return (
      <g>
        <rect x={14} y={78} width={32} height={26} rx={2} fill="none" stroke={SILVER} strokeWidth={2.2} />
        <polygon points={star(30, 91, 8)} fill={RED} />
      </g>
    )
  if (code === 'lgt-cs')
    return (
      <g>
        <rect x={12} y={76} width={36} height={30} rx={2} fill={RED} stroke={SILVER} strokeWidth={1.6} />
        <polygon points={star(22, 91, 6.5)} fill={SILVER} />
        <polygon points={star(38, 91, 6.5)} fill={SILVER} />
      </g>
    )
  if (code === 'gen-cg')
    return (
      <g>
        <Greca />
        <Stars n={3} startY={88} gap={15} r={6.5} />
        <polygon points={star(30, 43, 7.5)} fill={SILVER} stroke={RED} strokeWidth={2} />
      </g>
    )
  if (!m) return null
  const [, kind, nStr, mod] = m
  const n = Number(nStr)
  switch (kind) {
    case 'chev-red':
      return (
        <g>
          <Chevrons n={n} color={RED} width={5} />
          {mod === '-star' && <polygon points={star(30, 46, 6)} fill={GOLD} />}
        </g>
      )
    case 'chev-silver':
      return (
        <g>
          <Chevrons n={n} color={SILVER} width={6} />
          {mod === '-star' && <polygon points={star(30, 46, 6)} fill={RED} />}
        </g>
      )
    case 'bar':
      return <Bars n={n} red={mod === '-red'} />
    case 'star':
      return <Stars n={n} />
    case 'tower':
      return (
        <g>
          <Tower />
          <Stars n={n} startY={82} gap={16} r={6.5} />
        </g>
      )
    case 'gen':
      return (
        <g>
          <Greca />
          <Stars n={n} startY={88} gap={17} r={7} />
        </g>
      )
  }
  return null
}

export function Insegna({ code, size = 64, className = '', title }: { code: string; size?: number; className?: string; title?: string }) {
  const gid = `grad-${code}`
  return (
    <svg viewBox="0 0 60 120" width={size / 2} height={size} className={className} role="img" aria-label={title ?? 'Insegna di grado'}>
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id={gid} x1="0" x2="1">
          <stop offset="0" stopColor="#0b0b0f" />
          <stop offset="0.5" stopColor="#1c1d24" />
          <stop offset="1" stopColor="#0b0b0f" />
        </linearGradient>
      </defs>
      <path d="M8 117 L8 24 Q8 6 30 2 Q52 6 52 24 L52 117 Z" fill={`url(#${gid})`} stroke={RED} strokeWidth={2.6} />
      <circle cx={30} cy={17} r={5} fill={SILVER} stroke="#000" strokeOpacity={0.4} strokeWidth={0.8} />
      <circle cx={30} cy={17} r={2} fill="#9aa0ab" />
      <Content code={code} />
    </svg>
  )
}
