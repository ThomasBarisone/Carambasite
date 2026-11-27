import { useState } from 'react'
import { Phone, UserSearch } from 'lucide-react'
import { PageHero } from '../../components/Brand'
import { Empty, ErrorBox, Loading, Tabs } from '../../components/ui'
import { getRicercati } from '../../lib/api'
import { useApp, useAsync } from '../../lib/app'
import { dataBreve, euro } from '../../lib/format'
import type { Ricercato } from '../../lib/types'

export const PERICOLOSITA: Record<Ricercato['pericolosita'], string> = {
  bassa: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  media: 'bg-oro-500/15 text-oro-300 border-oro-500/30',
  alta: 'bg-arma-600/20 text-arma-300 border-arma-500/40',
  estrema: 'bg-arma-600 text-white border-arma-400',
}

export function CartaRicercato({ r }: { r: Ricercato }) {
  const catturato = r.stato === 'catturato'
  return (
    <div className={`card relative overflow-hidden ${catturato ? 'opacity-70' : ''}`}>
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-arma-500 via-arma-400 to-arma-600" />
      <div className="flex gap-4 p-5">
        <div className="relative grid h-36 w-28 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/10 bg-notte-950">
          {r.foto_url ? <img src={r.foto_url} alt={`${r.nome} ${r.cognome}`} className="h-full w-full object-cover" /> : <UserSearch className="h-12 w-12 text-notte-400" />}
          {catturato && (
            <div className="absolute inset-0 grid place-items-center bg-black/50">
              <span className="-rotate-12 rounded border-2 border-emerald-400 px-2 py-1 font-display text-sm uppercase tracking-widest text-emerald-300">Catturato</span>
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <span className={`chip border ${PERICOLOSITA[r.pericolosita]}`}>Pericolosità {r.pericolosita}</span>
          <h3 className="mt-2 text-xl uppercase leading-tight">
            {r.nome} {r.cognome}
          </h3>
          {r.alias && <div className="text-sm text-notte-200">detto {r.alias}</div>}
          {r.taglia ? <div className="mt-2 font-display text-2xl text-oro-300">{euro(r.taglia)}</div> : null}
          <div className="mt-1 text-xs text-notte-300">Segnalato il {dataBreve(r.created_at)}</div>
        </div>
      </div>
      {(r.reati || r.note) && (
        <div className="space-y-2 border-t border-white/10 px-5 py-4 text-sm">
          {r.reati && (
            <p>
              <span className="font-semibold text-arma-300">Reati: </span>
              <span className="text-slate-200">{r.reati}</span>
            </p>
          )}
          {r.note && <p className="text-notte-100">{r.note}</p>}
        </div>
      )}
    </div>
  )
}

export default function Ricercati() {
  const { data, loading, error, reload } = useAsync(getRicercati, [])
  const { settings } = useApp()
  const [tab, setTab] = useState<'ricercato' | 'catturato'>('ricercato')
  const list = (data ?? []).filter((r) => r.stato === tab)
  return (
    <>
      <PageHero eyebrow="Avviso alla cittadinanza" title="Ricercati" subtitle="Persone attualmente ricercate dall'Arma. Se hai informazioni utili non intervenire: contatta subito i Carabinieri." />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { id: 'ricercato', label: 'Ricercati' },
              { id: 'catturato', label: 'Catturati' },
            ]}
          />
          <div className="flex items-center gap-2 rounded-xl border border-arma-500/30 bg-arma-600/10 px-4 py-2 text-sm text-arma-100">
            <Phone className="h-4 w-4" /> Segnalazioni: chiama il <b className="font-display text-lg text-white">{settings.numero_emergenza}</b>
          </div>
        </div>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorBox message={error} onRetry={reload} />
        ) : !list.length ? (
          <Empty icon={<UserSearch className="h-10 w-10" />} title={tab === 'ricercato' ? 'Nessun ricercato' : 'Nessuna cattura recente'}>
            {tab === 'ricercato' ? 'Al momento non ci sono persone ricercate.' : 'Non ci sono catture da mostrare.'}
          </Empty>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {list.map((r) => (
              <CartaRicercato key={r.id} r={r} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
