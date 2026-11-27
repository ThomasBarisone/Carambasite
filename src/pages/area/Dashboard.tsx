import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Calculator, CalendarCheck, Clock, FileSignature, FolderOpen, Newspaper, Play, Radio, ScrollText, Shield, Timer, Users } from 'lucide-react'
import { Insegna } from '../../components/Insegna'
import { Emblema } from '../../components/Emblema'
import { Stat } from '../../components/ui'
import { dashboardStats, getBacheca, onDutyNow } from '../../lib/api'
import { useApp, useAsync, useAuth } from '../../lib/app'
import { durata, fraTempo, ora, oreDec, timer } from '../../lib/format'
import { useNow, useService } from './service'

function saluto() {
  const h = new Date().getHours()
  return h < 6 ? 'Buonanotte' : h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera'
}

export default function Dashboard() {
  const { profile, rank, perms } = useAuth()
  const { settings, rankById } = useApp()
  const service = useService()
  const now = useNow(1000)
  const stats = useAsync(dashboardStats, [service.version])
  const duty = useAsync(onDutyNow, [service.version])
  const bacheca = useAsync(getBacheca, [])

  useEffect(() => {
    const t = setInterval(() => {
      void stats.reload()
      void duty.reload()
    }, 60000)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const s = stats.data
  const mie = s?.mie_ore ?? 0
  const pct = Math.min(100, (mie / Math.max(1, settings.ore_minime)) * 100)

  return (
    <div className="space-y-6">
      <div className="chamfer relative overflow-hidden bg-gradient-to-br from-notte-800 via-notte-900 to-notte-950 p-6 sm:p-8 [--cut:28px]">
        <div className="absolute inset-y-0 left-0 w-[9px] bg-[linear-gradient(to_right,var(--color-arma-500)_0_3px,transparent_3px_6px,var(--color-arma-500)_6px_9px)]" />
        <img src="/img/carabinieri-logo-light.png" alt="" className="pointer-events-none absolute -right-8 -top-10 h-64 opacity-[0.06]" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Insegna code={rank?.insegna ?? 'plain'} size={84} title={rank?.nome} className="drop-shadow-xl" />
            <div>
              <div className="text-sm text-notte-200">{saluto()},</div>
              <h1 className="text-3xl uppercase sm:text-4xl">
                {rank?.abbr} {profile?.cognome}
              </h1>
              <div className="mt-1 text-xs uppercase tracking-wider text-oro-300">
                {rank?.nome} · Matricola {profile?.matricola}
              </div>
            </div>
          </div>
          <div className="w-full rounded-2xl border border-white/10 bg-black/20 p-4 md:w-80">
            {service.open ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    <span className="h-2 w-2 animate-pulse-soft rounded-full bg-emerald-400" /> In servizio
                  </span>
                  <span className="font-display text-lg tracking-wider text-white">{service.open.unit}</span>
                </div>
                <div className="mt-2 font-mono text-4xl tabular-nums text-white">{timer(now - new Date(service.open.started_at).getTime())}</div>
                <div className="mt-1 text-xs text-notte-300">Dalle {ora(service.open.started_at)}</div>
                <button onClick={service.stop} className="btn-primary mt-3 w-full">
                  Termina servizio
                </button>
              </>
            ) : (
              <>
                <div className="text-xs font-semibold uppercase tracking-wider text-notte-200">Fuori servizio</div>
                <p className="mt-1 text-sm text-notte-100">Inizia il turno scegliendo la tua PMZ.</p>
                <button onClick={service.askStart} className="btn mt-3 w-full bg-emerald-600 text-white hover:bg-emerald-500">
                  <Play className="h-4 w-4 fill-current" /> Prendi servizio
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="In servizio ora" value={s?.in_servizio ?? '—'} icon={<Radio className="h-6 w-6" />} accent="verde" />
        <Stat label="Effettivi" value={s?.effettivi ?? '—'} icon={<Users className="h-6 w-6" />} accent="notte" />
        <Stat label="Ore reparto (settimana)" value={s ? oreDec(s.ore_settimana) : '—'} icon={<Clock className="h-6 w-6" />} accent="oro" />
        <div className="card p-4 sm:p-5">
          <div className="flex items-center gap-4">
            <Emblema size={46} tono={pct >= 100 ? 'verde' : 'arma'}>
              <Timer className="h-5 w-5" />
            </Emblema>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-notte-200">Le mie ore</div>
              <div className="font-display text-2xl text-white sm:text-3xl">{oreDec(mie)}</div>
            </div>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
            <div className={`h-full rounded-full transition-all ${pct >= 100 ? 'bg-emerald-400' : 'bg-arma-500'}`} style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-1.5 text-[11px] text-notte-300">
            Minimo settimanale {settings.ore_minime} h · azzeramento lunedì
          </div>
        </div>
      </div>

      {perms.candidature && s && (s.candidature_nuove > 0 || s.prenotazioni_nuove > 0) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {s.candidature_nuove > 0 && (
            <Link to="/area-riservata/candidature" className="card card-hover flex items-center gap-3 border-oro-500/30 p-4">
              <FileSignature className="h-5 w-5 text-oro-300" />
              <span className="flex-1 text-sm">
                <b className="text-white">{s.candidature_nuove}</b> {s.candidature_nuove === 1 ? 'candidatura' : 'candidature'} in attesa di valutazione
              </span>
              <ArrowRight className="h-4 w-4 text-notte-300" />
            </Link>
          )}
          {s.prenotazioni_nuove > 0 && (
            <Link to="/area-riservata/prenotazioni" className="card card-hover flex items-center gap-3 border-oro-500/30 p-4">
              <CalendarCheck className="h-5 w-5 text-oro-300" />
              <span className="flex-1 text-sm">
                <b className="text-white">{s.prenotazioni_nuove}</b> {s.prenotazioni_nuove === 1 ? 'nuova prenotazione' : 'nuove prenotazioni'} da gestire
              </span>
              <ArrowRight className="h-4 w-4 text-notte-300" />
            </Link>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg uppercase">
              <Radio className="h-5 w-5 text-emerald-400" /> In servizio adesso
            </h2>
            <span className="chip bg-emerald-500/15 text-emerald-300">{duty.data?.length ?? 0}</span>
          </div>
          {!duty.data?.length ? (
            <p className="py-8 text-center text-sm text-notte-300">Nessun militare in servizio al momento.</p>
          ) : (
            <ul className="divide-y divide-white/5">
              {duty.data.map((d) => {
                const r = rankById(d.rank_id)
                return (
                  <li key={d.user_id} className="flex items-center gap-3 py-2.5">
                    <Insegna code={r?.insegna ?? 'plain'} size={40} title={r?.nome} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-white">
                        {r?.abbr} {d.nome} {d.cognome}
                      </div>
                      <div className="text-xs text-notte-300">da {durata(now - new Date(d.started_at).getTime())}</div>
                    </div>
                    <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-display text-sm tracking-wider text-emerald-200">{d.unit}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg uppercase">
              <Newspaper className="h-5 w-5 text-oro-300" /> Bacheca
            </h2>
            <Link to="/area-riservata/bacheca" className="text-xs font-semibold text-oro-300 hover:text-oro-200">
              Vedi tutto
            </Link>
          </div>
          {!bacheca.data?.length ? (
            <p className="py-8 text-center text-sm text-notte-300">Nessun avviso interno.</p>
          ) : (
            <ul className="space-y-3">
              {bacheca.data.slice(0, 3).map((c) => (
                <li key={c.id} className={`rounded-xl border p-3 ${c.in_evidenza ? 'border-oro-500/30 bg-oro-500/5' : 'border-white/5 bg-white/[0.02]'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white">{c.titolo}</span>
                    <span className="shrink-0 text-[11px] text-notte-300">{fraTempo(c.created_at)}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-notte-100">{c.testo}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { to: '/area-riservata/calcolatore', icon: <Calculator className="h-5 w-5" />, t: 'Calcolatore sanzioni' },
          { to: '/area-riservata/verbali', icon: <ScrollText className="h-5 w-5" />, t: 'Nuovo verbale' },
          { to: '/area-riservata/documenti', icon: <FolderOpen className="h-5 w-5" />, t: 'Documenti' },
          { to: '/area-riservata/sezione/codici-radio', icon: <Shield className="h-5 w-5" />, t: 'Codici radio' },
        ].map((q) => (
          <Link key={q.to} to={q.to} className="card card-hover flex items-center gap-3 p-4">
            <Emblema size={38} tono="notte">
              {q.icon}
            </Emblema>
            <span className="flex-1 text-sm font-semibold text-white">{q.t}</span>
            <ArrowRight className="h-4 w-4 text-notte-300" />
          </Link>
        ))}
      </div>
    </div>
  )
}
