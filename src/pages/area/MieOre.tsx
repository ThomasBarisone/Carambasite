import { History } from 'lucide-react'
import { ColumnChart } from '../../components/Charts'
import { AreaTitle, ErrorBox, Loading, Stat } from '../../components/ui'
import { getSessions } from '../../lib/api'
import { useApp, useAsync, useAuth } from '../../lib/app'
import { dataBreve, durata, inizioSettimana, ora, oreDa, oreDec, oreSettimanali } from '../../lib/format'
import { useService } from './service'
import { CalendarRange, Clock, Timer } from 'lucide-react'

export default function MieOre() {
  const { userId } = useAuth()
  const { settings } = useApp()
  const { version } = useService()
  const { data, loading, error, reload } = useAsync(() => getSessions({ userId: userId!, limit: 500 }), [userId, version])
  if (loading) return <Loading />
  if (error) return <ErrorBox message={error} onRetry={reload} />
  const sessions = data ?? []
  const settimana = oreDa(sessions, inizioSettimana())
  const mese = oreDa(sessions, new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const weeks = oreSettimanali(sessions, 8)

  return (
    <div className="space-y-6">
      <AreaTitle title="Le mie ore" subtitle="Storico dei tuoi turni di servizio. Le ore settimanali si azzerano ogni lunedì alle 00:00." icon={<History className="h-5 w-5" />} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Questa settimana" value={oreDec(settimana)} icon={<Timer className="h-6 w-6" />} accent={settimana >= settings.ore_minime ? 'verde' : 'arma'} hint={`Minimo ${settings.ore_minime} h`} />
        <Stat label="Questo mese" value={oreDec(mese)} icon={<CalendarRange className="h-6 w-6" />} accent="oro" />
        <Stat label="Turni registrati" value={sessions.length} icon={<Clock className="h-6 w-6" />} accent="notte" />
      </div>
      <div className="card p-5 sm:p-6">
        <h2 className="text-lg uppercase">Ore di servizio per settimana</h2>
        <p className="mb-2 text-xs text-notte-300">Ultime 8 settimane · ore</p>
        <ColumnChart data={weeks} unit="h" label="Ore di servizio" format={(v) => v.toFixed(1).replace('.', ',')} />
      </div>
      <div className="card overflow-hidden">
        <div className="border-b border-white/10 px-5 py-4">
          <h2 className="text-lg uppercase">Turni</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                <th>Data</th>
                <th>Unità</th>
                <th>Inizio</th>
                <th>Fine</th>
                <th className="text-right">Durata</th>
              </tr>
            </thead>
            <tbody>
              {sessions.slice(0, 100).map((s) => (
                <tr key={s.id}>
                  <td>{dataBreve(s.started_at)}</td>
                  <td>
                    <span className="font-display tracking-wider text-white">{s.unit}</span>
                  </td>
                  <td>{ora(s.started_at)}</td>
                  <td>{s.ended_at ? ora(s.ended_at) : <span className="chip bg-emerald-500/15 text-emerald-300">In corso</span>}</td>
                  <td className="text-right tabular-nums">{durata((s.ended_at ? new Date(s.ended_at).getTime() : Date.now()) - new Date(s.started_at).getTime())}</td>
                </tr>
              ))}
              {!sessions.length && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-notte-300">
                    Nessun turno registrato. Usa “Prendi servizio” in alto per iniziare.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
