import { useMemo, useState } from 'react'
import { ClipboardList, Search } from 'lucide-react'
import { AreaTitle, Empty, ErrorBox, Loading } from '../../components/ui'
import { getLog } from '../../lib/api'
import { useAsync } from '../../lib/app'
import { dataOra } from '../../lib/format'

function colore(azione: string) {
  if (/cancell|espuls|eliminat|sospes|richiamo|retroc/i.test(azione)) return 'bg-arma-500'
  if (/promoz|creato|aggiunt|accettat|riattiv|editor|encomio/i.test(azione)) return 'bg-emerald-400'
  return 'bg-oro-400'
}

export default function Registro() {
  const { data, loading, error, reload } = useAsync(() => getLog(500), [])
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (data ?? []).filter((l) => !s || `${l.azione} ${l.dettagli} ${l.autore_nome}`.toLowerCase().includes(s))
  }, [data, q])
  return (
    <div>
      <AreaTitle
        title="Registro attività"
        subtitle="Chi ha fatto cosa: account, promozioni, modifiche ai contenuti e alle impostazioni."
        icon={<ClipboardList className="h-5 w-5" />}
        actions={
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-notte-300" />
            <input className="input pl-10" placeholder="Cerca nel registro…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        }
      />
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : !list.length ? (
        <Empty icon={<ClipboardList className="h-10 w-10" />} title="Registro vuoto">
          Le azioni importanti compariranno qui.
        </Empty>
      ) : (
        <ol className="relative space-y-1 border-l border-white/10 pl-6">
          {list.map((l) => (
            <li key={l.id} className="relative rounded-xl px-3 py-2.5 hover:bg-white/[0.03]">
              <span className={`absolute -left-[30px] top-4 h-2.5 w-2.5 rounded-full ring-4 ring-notte-950 ${colore(l.azione)}`} />
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
                <span className="font-semibold text-white">{l.azione}</span>
                <span className="text-sm text-notte-100">{l.dettagli}</span>
              </div>
              <div className="text-xs text-notte-300">
                {l.autore_nome} · {dataOra(l.created_at)}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
