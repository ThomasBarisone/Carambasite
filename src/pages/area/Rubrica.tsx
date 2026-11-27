import { useMemo, useState } from 'react'
import { Contact, MessageCircle, Phone, Search, UserRound } from 'lucide-react'
import { Insegna } from '../../components/Insegna'
import { AreaTitle, ErrorBox, Loading } from '../../components/ui'
import { getProfiles, onDutyNow } from '../../lib/api'
import { useApp, useAsync } from '../../lib/app'
import { LIVELLI } from '../../lib/types'

export default function Rubrica() {
  const { rankById } = useApp()
  const { data, loading, error, reload } = useAsync(getProfiles, [])
  const duty = useAsync(onDutyNow, [])
  const [q, setQ] = useState('')
  const onDuty = useMemo(() => new Map((duty.data ?? []).map((d) => [d.user_id, d.unit])), [duty.data])

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (data ?? [])
      .filter((p) => p.stato === 'attivo')
      .filter((p) => !s || `${p.nome} ${p.cognome} ${p.matricola} ${p.discord} ${rankById(p.rank_id)?.nome}`.toLowerCase().includes(s))
      .sort((a, b) => (rankById(b.rank_id)?.ordine ?? 0) - (rankById(a.rank_id)?.ordine ?? 0))
  }, [data, q, rankById])

  return (
    <div>
      <AreaTitle
        title="Rubrica"
        subtitle={`${list.length} militari attivi`}
        icon={<Contact className="h-5 w-5" />}
        actions={
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-notte-300" />
            <input className="input pl-10" placeholder="Cerca per nome, grado, matricola…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        }
      />
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : (
        <div className="space-y-8">
          {[...LIVELLI].reverse().map((l) => {
            const g = list.filter((p) => rankById(p.rank_id)?.livello === l.id)
            if (!g.length) return null
            return (
              <div key={l.id}>
                <h2 className="mb-3 text-sm uppercase tracking-[0.2em] text-oro-300">{l.nome}</h2>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {g.map((p) => {
                    const r = rankById(p.rank_id)
                    const unit = onDuty.get(p.id)
                    return (
                      <div key={p.id} className="card flex items-center gap-3 p-4">
                        <div className="relative">
                          <div className="grid h-14 w-14 place-items-center overflow-hidden rounded-full border border-white/15 bg-notte-950">
                            {p.foto_url ? <img src={p.foto_url} alt="" className="h-full w-full object-cover" /> : <UserRound className="h-7 w-7 text-notte-400" />}
                          </div>
                          <span className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-notte-900 ${unit ? 'bg-emerald-400' : 'bg-notte-500'}`} title={unit ? `In servizio (${unit})` : 'Fuori servizio'} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[11px] font-semibold uppercase tracking-wider text-oro-300">{r?.nome}</div>
                          <div className="truncate font-semibold text-white">
                            {p.nome} {p.cognome}
                          </div>
                          <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-notte-200">
                            {p.discord && (
                              <span className="flex items-center gap-1">
                                <MessageCircle className="h-3 w-3" /> {p.discord}
                              </span>
                            )}
                            {p.telefono && (
                              <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" /> {p.telefono}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-col items-center gap-1">
                          <Insegna code={r?.insegna ?? 'plain'} size={44} title={r?.nome} />
                          {unit && <span className="font-display text-[10px] tracking-wider text-emerald-300">{unit}</span>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
