import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Building2, Play, Radio, Square } from 'lucide-react'
import { getOpenSession, getUnits, serviceStart, serviceStop } from '../../lib/api'
import { useAuth } from '../../lib/app'
import { durata, timer } from '../../lib/format'
import type { ServiceSession, Unit } from '../../lib/types'
import { Modal, Spinner, useUi } from '../../components/ui'

interface ServiceCtx {
  open: ServiceSession | null
  units: Unit[]
  loading: boolean
  version: number
  askStart: () => void
  stop: () => Promise<void>
  refresh: () => Promise<void>
}
const Ctx = createContext<ServiceCtx | null>(null)

export function ServiceProvider({ children }: { children: ReactNode }) {
  const { userId, perms } = useAuth()
  const { toast, confirm } = useUi()
  const [open, setOpen] = useState<ServiceSession | null>(null)
  const [units, setUnits] = useState<Unit[]>([])
  const [loading, setLoading] = useState(true)
  const [picker, setPicker] = useState(false)
  const [busy, setBusy] = useState(false)
  const [version, setVersion] = useState(0)

  const refresh = useCallback(async () => {
    if (!userId || !perms.base) return setLoading(false)
    try {
      const [s, u] = await Promise.all([getOpenSession(userId), getUnits()])
      setOpen(s)
      setUnits(u.filter((x) => x.attiva))
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [userId, perms.base])
  useEffect(() => {
    void refresh()
  }, [refresh])

  const start = async (unit: string) => {
    setBusy(true)
    try {
      setOpen(await serviceStart(unit))
      setPicker(false)
      setVersion((v) => v + 1)
      toast(`In servizio come ${unit}. Buon turno!`)
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    } finally {
      setBusy(false)
    }
  }
  const stop = useCallback(async () => {
    const ok = await confirm({ title: 'Terminare il servizio?', message: 'Il turno verrà chiuso e le ore conteggiate nella settimana.', confirmLabel: 'Termina servizio', danger: true })
    if (!ok) return
    try {
      await serviceStop()
      setOpen(null)
      setVersion((v) => v + 1)
      toast('Servizio terminato. Ore registrate.')
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }, [confirm, toast])

  const value = useMemo(() => ({ open, units, loading, version, askStart: () => setPicker(true), stop, refresh }), [open, units, loading, version, stop, refresh])

  return (
    <Ctx.Provider value={value}>
      {children}
      <Modal open={picker} onClose={() => setPicker(false)} title="Prendi servizio">
        <p className="mb-4 text-sm text-notte-200">Scegli <b className="text-white">COMANDO</b> se sei al desk in caserma, oppure la tua PMZ se sei di pattuglia. Il nominativo sarà visibile ai colleghi in servizio.</p>
        {units.length === 0 ? (
          <p className="text-sm text-arma-300">Nessuna unità attiva: chiedi a un Generale di aggiungere le PMZ.</p>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {units.map((u) => {
              const desk = u.nome.toUpperCase() === 'COMANDO'
              return (
                <button
                  key={u.id}
                  disabled={busy}
                  onClick={() => start(u.nome)}
                  className={`group flex flex-col items-center gap-1 rounded-xl border px-3 py-4 transition hover:border-arma-500 hover:bg-arma-600/20 ${
                    desk ? 'col-span-2 border-oro-500/40 bg-oro-500/10 sm:col-span-3' : 'border-white/10 bg-white/[0.03]'
                  }`}
                >
                  {desk ? <Building2 className="h-5 w-5 text-oro-300" /> : <Radio className="h-5 w-5 text-notte-300 group-hover:text-arma-300" />}
                  <span className="font-display text-xl tracking-wider text-white">{u.nome}</span>
                  {desk && <span className="text-[11px] uppercase tracking-wider text-oro-200">Servizio al desk in caserma</span>}
                </button>
              )
            })}
          </div>
        )}
        {busy && (
          <div className="mt-4 flex justify-center">
            <Spinner />
          </div>
        )}
      </Modal>
    </Ctx.Provider>
  )
}

export function useService() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useService fuori da ServiceProvider')
  return c
}

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
  return now
}

/** Cronometro hh:mm:ss che si aggiorna da solo senza ridisegnare la pagina intera. */
export function Cronometro({ since, className = '' }: { since: string; className?: string }) {
  const now = useNow(1000)
  return <span className={className}>{timer(now - new Date(since).getTime())}</span>
}

/** Durata indicativa (aggiornata ogni 30 secondi). */
export function DurataDa({ since }: { since: string }) {
  const now = useNow(30000)
  return <>{durata(now - new Date(since).getTime())}</>
}

export function ServiceButton({ compact }: { compact?: boolean }) {
  const { open, loading, askStart, stop } = useService()
  if (loading) return null
  if (!open)
    return (
      <button onClick={askStart} className="btn bg-emerald-600 text-white shadow-lg shadow-emerald-900/30 hover:bg-emerald-500">
        <Play className="h-4 w-4 fill-current" /> {compact ? 'Servizio' : 'Prendi servizio'}
      </button>
    )
  return (
    <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-1 pl-3 pr-1">
      <span className="h-2 w-2 animate-pulse-soft rounded-full bg-emerald-400" />
      <span className="hidden font-display text-sm tracking-wider text-emerald-200 sm:inline">{open.unit}</span>
      <Cronometro since={open.started_at} className="font-mono text-sm tabular-nums text-white" />
      <button onClick={stop} className="btn btn-sm bg-arma-600 text-white hover:bg-arma-500" title="Termina servizio">
        <Square className="h-3.5 w-3.5 fill-current" /> <span className="hidden sm:inline">Termina</span>
      </button>
    </div>
  )
}
