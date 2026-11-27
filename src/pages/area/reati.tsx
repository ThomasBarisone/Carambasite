import { useMemo, useState } from 'react'
import { AlertTriangle, Minus, Plus, Search, Trash2 } from 'lucide-react'
import { Tabs } from '../../components/ui'
import { euro, mesi } from '../../lib/format'
import type { ListinoItem, ReatoVerbale } from '../../lib/types'

export function toReato(i: ListinoItem): ReatoVerbale {
  return { id: i.id, articolo: i.articolo, rubrica: i.rubrica, importo: i.importo ?? 0, mesi: i.mesi ?? 0, punti: i.punti ?? 0, qty: 1 }
}

export function totali(reati: ReatoVerbale[]) {
  return reati.reduce(
    (t, r) => ({ multa: t.multa + r.importo * r.qty, mesi: t.mesi + r.mesi * r.qty, punti: t.punti + r.punti * r.qty }),
    { multa: 0, mesi: 0, punti: 0 },
  )
}

export function ReatiPicker({ listino, onAdd, selected }: { listino: ListinoItem[]; onAdd: (i: ListinoItem) => void; selected: string[] }) {
  const [tab, setTab] = useState<'cp' | 'cds'>('cp')
  const [q, setQ] = useState('')
  const items = useMemo(() => {
    const s = q.trim().toLowerCase()
    return listino.filter((i) => i.listino === tab && (!s || `${i.articolo} ${i.rubrica}`.toLowerCase().includes(s)))
  }, [listino, tab, q])
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Tabs value={tab} onChange={setTab} items={[{ id: 'cp', label: 'Codice Penale' }, { id: 'cds', label: 'Codice Strada' }]} />
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-notte-300" />
          <input className="input pl-9" placeholder="Cerca reato o articolo…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <ul className="mt-3 max-h-[52vh] flex-1 space-y-1 overflow-y-auto pr-1">
        {items.map((i) => {
          const sel = selected.includes(i.id)
          return (
            <li key={i.id}>
              <button
                type="button"
                onClick={() => onAdd(i)}
                className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${sel ? 'border-arma-500/50 bg-arma-600/15' : 'border-white/5 bg-white/[0.02] hover:border-white/20'}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-oro-300">
                    {i.articolo} <span className="font-normal text-notte-300">· {i.categoria}</span>
                  </div>
                  <div className="truncate text-sm font-semibold text-white">{i.rubrica}</div>
                </div>
                <div className="shrink-0 text-right text-xs">
                  <div className="font-semibold text-white">{euro(i.importo)}</div>
                  <div className="text-notte-200">{i.mesi ? mesi(i.mesi) : i.punti ? `-${i.punti} pt` : ''}</div>
                </div>
                <Plus className="h-4 w-4 shrink-0 text-notte-300" />
              </button>
            </li>
          )
        })}
        {!items.length && <li className="py-6 text-center text-sm text-notte-300">Nessun risultato</li>}
      </ul>
    </div>
  )
}

export function Riepilogo({ reati, setReati, listino }: { reati: ReatoVerbale[]; setReati: (r: ReatoVerbale[]) => void; listino: ListinoItem[] }) {
  const t = totali(reati)
  const info = reati.map((r) => listino.find((l) => l.id === r.id)).filter(Boolean) as ListinoItem[]
  const accessorie = [...new Set(info.map((i) => i.accessoria).filter(Boolean))]
  const avvisi = info.filter((i) => i.note).map((i) => `${i.rubrica}: ${i.note}`)
  const soloNoPerq = info.length > 0 && info.every((i) => /perquisizione vietata/i.test(i.note))
  const qty = (idx: number, d: number) => setReati(reati.map((r, i) => (i === idx ? { ...r, qty: Math.max(1, r.qty + d) } : r)))
  return (
    <div className="space-y-4">
      {!reati.length ? (
        <p className="rounded-xl border border-dashed border-white/10 py-10 text-center text-sm text-notte-300">Seleziona i reati dall'elenco.</p>
      ) : (
        <ul className="space-y-2">
          {reati.map((r, idx) => (
            <li key={r.id + idx} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="text-[11px] text-oro-300">{r.articolo}</div>
                <div className="truncate text-sm font-semibold text-white">{r.rubrica}</div>
                <div className="text-xs text-notte-200">
                  {euro(r.importo)}
                  {r.mesi ? ` · ${mesi(r.mesi)}` : ''}
                  {r.punti ? ` · -${r.punti} pt` : ''}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" className="rounded-lg p-1.5 hover:bg-white/10" onClick={() => qty(idx, -1)} aria-label="Diminuisci">
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-6 text-center font-display text-white">{r.qty}</span>
                <button type="button" className="rounded-lg p-1.5 hover:bg-white/10" onClick={() => qty(idx, 1)} aria-label="Aumenta">
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button type="button" className="rounded-lg p-1.5 text-notte-300 hover:bg-arma-600/20 hover:text-arma-300" onClick={() => setReati(reati.filter((_, i) => i !== idx))} aria-label="Rimuovi">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-oro-500/30 bg-oro-500/10 p-3 text-center">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-oro-200">Multa totale</div>
          <div className="font-display text-xl text-white sm:text-2xl">{euro(t.multa)}</div>
        </div>
        <div className="rounded-xl border border-arma-500/30 bg-arma-600/10 p-3 text-center">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-arma-200">Reclusione</div>
          <div className="font-display text-xl text-white sm:text-2xl">{t.mesi} mesi</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-notte-200">Punti patente</div>
          <div className="font-display text-xl text-white sm:text-2xl">{t.punti ? `-${t.punti}` : 0}</div>
        </div>
      </div>
      {accessorie.length > 0 && (
        <div className="rounded-xl border border-white/10 p-3 text-sm">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-notte-200">Sanzioni accessorie</div>
          <ul className="list-disc pl-5 text-slate-200">
            {accessorie.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      )}
      {soloNoPerq && (
        <div className="flex gap-2 rounded-xl border border-arma-500/40 bg-arma-600/15 p-3 text-sm text-arma-100">
          <AlertTriangle className="h-4 w-4 shrink-0" /> Con questi soli reati la perquisizione non è consentita.
        </div>
      )}
      {avvisi.length > 0 && (
        <details className="rounded-xl border border-white/10 p-3 text-sm">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-notte-200">Note operative ({avvisi.length})</summary>
          <ul className="mt-2 space-y-1 text-notte-100">
            {avvisi.map((a) => (
              <li key={a}>• {a}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
