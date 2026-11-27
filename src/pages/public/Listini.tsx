import { useMemo, useState } from 'react'
import { AlertTriangle, CarFront, ChevronDown, ClipboardCheck, Gavel, Search } from 'lucide-react'
import { PageHero } from '../../components/Brand'
import { ErrorBox, Loading, Tabs } from '../../components/ui'
import { getListino } from '../../lib/api'
import { useAsync } from '../../lib/app'
import { euro, mesi } from '../../lib/format'
import type { ListinoItem, ListinoTipo } from '../../lib/types'

export const COLORI_CATEGORIA: Record<string, string> = {
  'Contro lo Stato': 'bg-emerald-900 text-emerald-100',
  'Contro la Pubblica Amministrazione': 'bg-emerald-700 text-white',
  "Contro l'Attività Giudiziaria": 'bg-emerald-300 text-emerald-950',
  "Contro l'Ordine Pubblico": 'bg-slate-100 text-slate-900',
  'Contro la Persona': 'bg-rose-400 text-rose-950',
  'Contro il Patrimonio': 'bg-red-700 text-white',
  Contravvenzioni: 'bg-red-900 text-red-50',
  'Leggi Speciali': 'bg-slate-500 text-white',
  'Illeciti amministrativi': 'bg-emerald-700 text-white',
  Reati: 'bg-red-700 text-white',
  Attestati: 'bg-oro-500 text-notte-950',
  Licenze: 'bg-notte-500 text-white',
}

function Riga({ item }: { item: ListinoItem }) {
  const [open, setOpen] = useState(false)
  const perquisizione = /perquisizione vietata/i.test(item.note)
  return (
    <div className={`border-t border-white/5 transition ${open ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'}`}>
      <button className="grid w-full grid-cols-[1fr_auto] items-center gap-3 px-4 py-3.5 text-left md:grid-cols-[150px_1fr_130px_110px_90px_28px]" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="hidden text-xs font-semibold text-oro-300 md:block">{item.articolo || '—'}</span>
        <span className="min-w-0">
          <span className="block text-xs font-semibold text-oro-300 md:hidden">{item.articolo}</span>
          <span className="font-semibold text-white">{item.rubrica}</span>
          {perquisizione && (
            <span className="ml-2 inline-flex translate-y-[-1px] items-center gap-1 rounded bg-arma-600/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-arma-300">
              <AlertTriangle className="h-3 w-3" /> No perquisizione
            </span>
          )}
          <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-notte-200 md:hidden">
            <span>Multa: <b className="text-white">{euro(item.importo)}</b></span>
            {item.listino !== 'attestati' && <span>Reclusione: <b className="text-white">{mesi(item.mesi)}</b></span>}
            {item.punti ? <span>Punti: <b className="text-white">-{item.punti}</b></span> : null}
          </span>
        </span>
        <span className="hidden text-right font-display text-lg text-white md:block">{euro(item.importo)}</span>
        <span className="hidden text-right text-sm text-slate-200 md:block">{item.listino === 'attestati' ? '' : mesi(item.mesi)}</span>
        <span className="hidden text-right text-sm text-slate-200 md:block">{item.punti ? `-${item.punti}` : item.listino === 'cds' ? '—' : ''}</span>
        <ChevronDown className={`h-4 w-4 text-notte-300 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="space-y-2 px-4 pb-4 text-sm md:pl-[166px]">
          {item.descrizione && <p className="text-notte-100">{item.descrizione}</p>}
          {item.accessoria && (
            <p>
              <span className="font-semibold text-arma-300">Sanzione accessoria:</span> <span className="text-slate-200">{item.accessoria}</span>
            </p>
          )}
          {item.note && (
            <p className="rounded-lg border border-oro-500/25 bg-oro-500/5 px-3 py-2 text-oro-100">
              <span className="font-semibold">Note: </span>
              {item.note}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default function Listini() {
  const [tab, setTab] = useState<ListinoTipo>('cp')
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string | null>(null)
  const { data, loading, error, reload } = useAsync(getListino, [])

  const items = useMemo(() => (data ?? []).filter((i) => i.listino === tab), [data, tab])
  const categorie = useMemo(() => [...new Set(items.map((i) => i.categoria))], [items])
  const filtrati = useMemo(() => {
    const s = q.trim().toLowerCase()
    return items.filter(
      (i) => (!cat || i.categoria === cat) && (!s || `${i.articolo} ${i.rubrica} ${i.descrizione} ${i.note}`.toLowerCase().includes(s)),
    )
  }, [items, q, cat])
  const gruppi = useMemo(() => {
    const m = new Map<string, ListinoItem[]>()
    for (const i of filtrati) m.set(i.categoria, [...(m.get(i.categoria) ?? []), i])
    return [...m.entries()]
  }, [filtrati])

  const changeTab = (t: ListinoTipo) => {
    setTab(t)
    setCat(null)
    setQ('')
  }

  return (
    <>
      <PageHero eyebrow="Vademecum FdO" title="Listini" subtitle="Sanzioni e mesi di reclusione del Codice Penale e del Codice della Strada di Roma Sovrana RP, e i prezzi degli attestati rilasciati dal Comando." />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            value={tab}
            onChange={changeTab}
            items={[
              { id: 'cp', label: <><Gavel className="h-4 w-4" /> Codice Penale</> },
              { id: 'cds', label: <><CarFront className="h-4 w-4" /> Codice della Strada</> },
              { id: 'attestati', label: <><ClipboardCheck className="h-4 w-4" /> Attestati</> },
            ]}
          />
          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-notte-300" />
            <input className="input pl-10" placeholder="Cerca articolo o reato…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cerca" />
          </div>
        </div>

        {categorie.length > 1 && (
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={() => setCat(null)} className={`chip border py-1 ${!cat ? 'border-white bg-white text-notte-950' : 'border-white/15 text-notte-100 hover:border-white/40'}`}>
              Tutte
            </button>
            {categorie.map((c) => (
              <button key={c} onClick={() => setCat(c === cat ? null : c)} className={`chip border py-1 ${cat === c ? 'border-white bg-white text-notte-950' : 'border-white/15 text-notte-100 hover:border-white/40'}`}>
                {c}
              </button>
            ))}
          </div>
        )}

        <div className="mt-6">
          {loading ? (
            <Loading />
          ) : error ? (
            <ErrorBox message={error} onRetry={reload} />
          ) : tab === 'attestati' ? (
            <div className="grid gap-5 md:grid-cols-3">
              {filtrati.map((a) => (
                <div key={a.id} className="card relative flex flex-col overflow-hidden p-6">
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-oro-400 to-oro-600" />
                  <span className={`chip self-start ${COLORI_CATEGORIA[a.categoria] ?? 'bg-white/10'}`}>{a.categoria}</span>
                  <h3 className="mt-3 text-xl uppercase leading-tight">{a.rubrica}</h3>
                  <p className="mt-2 flex-1 text-sm text-notte-100">{a.descrizione}</p>
                  {a.note && <p className="mt-3 text-xs text-notte-300">{a.note}</p>}
                  <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-4">
                    <span className="text-xs uppercase tracking-wider text-notte-300">Prezzo</span>
                    <span className="font-display text-3xl text-oro-300">{euro(a.importo)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : !gruppi.length ? (
            <p className="py-12 text-center text-notte-200">Nessun risultato per “{q}”.</p>
          ) : (
            <div className="space-y-6">
              {gruppi.map(([categoria, rows]) => (
                <div key={categoria} className="overflow-hidden rounded-2xl border border-white/10 bg-notte-900/60">
                  <div className={`flex items-center justify-between px-4 py-2.5 ${COLORI_CATEGORIA[categoria] ?? 'bg-notte-700 text-white'}`}>
                    <h3 className="font-display text-sm uppercase tracking-[0.15em] !text-inherit">{categoria}</h3>
                    <span className="text-xs font-semibold opacity-80">{rows.length}</span>
                  </div>
                  <div className="hidden grid-cols-[150px_1fr_130px_110px_90px_28px] gap-3 bg-notte-800/60 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-notte-200 md:grid">
                    <span>Articolo</span>
                    <span>Rubrica</span>
                    <span className="text-right">Multa</span>
                    <span className="text-right">Reclusione</span>
                    <span className="text-right">{tab === 'cds' ? 'Punti' : ''}</span>
                    <span />
                  </div>
                  {rows.map((r) => (
                    <Riga key={r.id} item={r} />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
        <p className="mt-8 text-xs text-notte-300">
          Clicca su una voce per leggere la descrizione completa, le sanzioni accessorie e le note operative. I militari possono calcolare il totale di un verbale con il calcolatore dell'area riservata.
        </p>
      </div>
    </>
  )
}
