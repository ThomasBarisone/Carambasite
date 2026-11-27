import { useEffect, useRef, useState } from 'react'
import { Table2, BarChart3 } from 'lucide-react'

// Grafici a serie singola: colonne sottili (max 24px) con estremità arrotondata,
// griglia sottile, tooltip al passaggio del mouse e vista tabella alternativa.

const BAR = '#dfbd52' // oro-400 sulla superficie scura

function niceMax(v: number) {
  if (v <= 0) return 1
  const p = Math.pow(10, Math.floor(Math.log10(v)))
  const n = v / p
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10
  return step * p
}

export function ColumnChart({
  data, unit = '', format = (v: number) => v.toFixed(1), height = 200, highlightLast = true, label,
}: {
  data: { label: string; value: number; hint?: string }[]
  unit?: string
  format?: (v: number) => string
  height?: number
  highlightLast?: boolean
  label: string
}) {
  const [hover, setHover] = useState<number | null>(null)
  const [table, setTable] = useState(false)
  const max = niceMax(Math.max(...data.map((d) => d.value), 0))
  const ticks = [0, max / 2, max]
  const box = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(600)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [table])
  const H = height
  const padL = 40
  const padB = 26
  const padT = 18
  const plotW = W - padL - 8
  const plotH = H - padB - padT
  const slot = plotW / Math.max(1, data.length)
  const bw = Math.min(24, slot * 0.55)

  return (
    <div>
      <div className="mb-2 flex justify-end">
        <button className="btn-ghost btn-sm" onClick={() => setTable((t) => !t)} aria-pressed={table}>
          {table ? <BarChart3 className="h-3.5 w-3.5" /> : <Table2 className="h-3.5 w-3.5" />} {table ? 'Grafico' : 'Tabella'}
        </button>
      </div>
      {table ? (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Periodo</th>
                <th className="text-right">{label}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.label}>
                  <td>{d.hint ?? d.label}</td>
                  <td className="text-right tabular-nums">
                    {format(d.value)} {unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative" ref={box}>
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block w-full" role="img" aria-label={label}>
            {ticks.map((t) => {
              const y = padT + plotH - (t / max) * plotH
              return (
                <g key={t}>
                  <line x1={padL} x2={W - 8} y1={y} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
                  <text x={padL - 8} y={y + 4} textAnchor="end" fontSize={11} fill="#7d92c4">
                    {Number.isInteger(t) ? t : t.toFixed(1)}
                  </text>
                </g>
              )
            })}
            {data.map((d, i) => {
              const h = (d.value / max) * plotH
              const x = padL + slot * i + (slot - bw) / 2
              const y = padT + plotH - h
              const r = Math.min(4, h)
              const isLast = highlightLast && i === data.length - 1
              const active = hover === i
              return (
                <g key={d.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                  <rect x={padL + slot * i} y={padT} width={slot} height={plotH} fill="transparent" />
                  {h > 0 && (
                    <path
                      d={`M${x} ${padT + plotH} L${x} ${y + r} Q${x} ${y} ${x + r} ${y} L${x + bw - r} ${y} Q${x + bw} ${y} ${x + bw} ${y + r} L${x + bw} ${padT + plotH} Z`}
                      fill={BAR}
                      opacity={hover === null || active ? 1 : 0.55}
                    />
                  )}
                  {(isLast || active) && (
                    <text x={x + bw / 2} y={y - 6} textAnchor="middle" fontSize={11} fontWeight={600} fill="#ffffff">
                      {format(d.value)}
                    </text>
                  )}
                  {(slot >= 44 || isLast || i % Math.ceil(44 / slot) === 0) && (
                    <text x={x + bw / 2} y={H - 8} textAnchor="middle" fontSize={11} fill={isLast ? '#ffffff' : '#7d92c4'}>
                      {d.label}
                    </text>
                  )}
                </g>
              )
            })}
            <line x1={padL} x2={W - 8} y1={padT + plotH} y2={padT + plotH} stroke="rgba(255,255,255,0.2)" strokeWidth={1} />
          </svg>
          {hover !== null && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-lg border border-white/15 bg-notte-800 px-2.5 py-1.5 text-xs shadow-xl"
              style={{ left: `${((padL + slot * hover + slot / 2) / W) * 100}%`, top: 4 }}
            >
              <div className="text-notte-200">{data[hover].hint ?? data[hover].label}</div>
              <div className="font-semibold text-white">
                {format(data[hover].value)} {unit}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function HBarList({ data, format = (v: number) => String(v), unit = '' }: { data: { label: string; value: number; sub?: string }[]; format?: (v: number) => string; unit?: string }) {
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label} className="group" title={`${d.label}: ${format(d.value)} ${unit}`}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate text-slate-200">
              {d.label}
              {d.sub && <span className="ml-1.5 text-xs text-notte-300">{d.sub}</span>}
            </span>
            <span className="shrink-0 tabular-nums font-semibold text-white">
              {format(d.value)} {unit}
            </span>
          </div>
          <div className="h-3 rounded-r bg-white/[0.04]">
            <div className="h-3 rounded-r-[4px] transition-all group-hover:brightness-110" style={{ width: `${(d.value / max) * 100}%`, background: BAR }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
