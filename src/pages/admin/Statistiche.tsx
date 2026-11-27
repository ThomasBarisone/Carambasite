import { useMemo } from 'react'
import { BarChart3, Clock, FileSignature, ScrollText, Users } from 'lucide-react'
import { ColumnChart, HBarList } from '../../components/Charts'
import { AreaTitle, Loading, Stat } from '../../components/ui'
import { getCandidature, getProfiles, getSessions, getVerbali } from '../../lib/api'
import { useApp, useAsync } from '../../lib/app'
import { inizioSettimana, oreDa, oreDec, oreSettimanali } from '../../lib/format'
import { LIVELLI } from '../../lib/types'
import { STATI_CANDIDATURA } from '../public/Bando'

export default function Statistiche() {
  const { rankById } = useApp()
  const from = useMemo(() => {
    const d = inizioSettimana()
    d.setDate(d.getDate() - 7 * 11)
    return d.toISOString()
  }, [])
  const sess = useAsync(() => getSessions({ from }), [from])
  const people = useAsync(getProfiles, [])
  const cand = useAsync(getCandidature, [])
  const verb = useAsync(getVerbali, [])

  if (sess.loading || people.loading) return <Loading />
  const sessions = sess.data ?? []
  const attivi = (people.data ?? []).filter((p) => p.stato === 'attivo')
  const ws = inizioSettimana()
  const weeks = oreSettimanali(sessions, 12)
  const top = attivi
    .map((p) => ({ label: `${rankById(p.rank_id)?.abbr ?? ''} ${p.nome} ${p.cognome}`, value: oreDa(sessions.filter((s) => s.user_id === p.id), ws) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8)
  const perLivello = [...LIVELLI].reverse().map((l) => ({ label: l.nome, value: attivi.filter((p) => rankById(p.rank_id)?.livello === l.id).length }))
  const perStato = (Object.keys(STATI_CANDIDATURA) as (keyof typeof STATI_CANDIDATURA)[]).map((k) => ({ label: STATI_CANDIDATURA[k].label, value: (cand.data ?? []).filter((c) => c.stato === k).length }))
  const verbMese = (verb.data ?? []).filter((v) => new Date(v.created_at) >= new Date(new Date().getFullYear(), new Date().getMonth(), 1)).length

  return (
    <div className="space-y-6">
      <AreaTitle title="Statistiche" subtitle="Andamento del reparto." icon={<BarChart3 className="h-5 w-5" />} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Effettivi attivi" value={attivi.length} icon={<Users className="h-6 w-6" />} accent="notte" />
        <Stat label="Ore questa settimana" value={oreDec(weeks[weeks.length - 1]?.value ?? 0)} icon={<Clock className="h-6 w-6" />} accent="oro" />
        <Stat label="Candidature totali" value={cand.data?.length ?? 0} icon={<FileSignature className="h-6 w-6" />} accent="notte" />
        <Stat label="Verbali questo mese" value={verbMese} icon={<ScrollText className="h-6 w-6" />} accent="arma" />
      </div>
      <div className="card p-5 sm:p-6">
        <h2 className="text-lg uppercase">Ore di servizio del reparto</h2>
        <p className="mb-2 text-xs text-notte-300">Totale ore per settimana · ultime 12 settimane</p>
        <ColumnChart data={weeks} unit="h" label="Ore di servizio del reparto" format={(v) => v.toFixed(0)} height={230} />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-5 sm:p-6">
          <h2 className="mb-4 text-lg uppercase">Più ore questa settimana</h2>
          {top.some((t) => t.value > 0) ? <HBarList data={top.filter((t) => t.value > 0)} format={(v) => v.toFixed(1).replace('.', ',')} unit="h" /> : <p className="text-sm text-notte-300">Nessun turno questa settimana.</p>}
        </div>
        <div className="card p-5 sm:p-6">
          <h2 className="mb-4 text-lg uppercase">Effettivi per livello</h2>
          <HBarList data={perLivello} />
        </div>
        <div className="card p-5 sm:p-6">
          <h2 className="mb-4 text-lg uppercase">Candidature per stato</h2>
          <HBarList data={perStato} />
        </div>
      </div>
    </div>
  )
}
