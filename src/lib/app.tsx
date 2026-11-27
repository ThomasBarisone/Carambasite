import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { db } from './db'
import { getProfile, getRanks, getSettings } from './api'
import { RANKS_SEED, SETTINGS_SEED } from '../data/seed'
import type { Profile, Rank, Settings } from './types'

// ------------------------------------------------------------ dati globali (gradi + impostazioni)
interface AppCtx {
  settings: Settings
  ranks: Rank[]
  rankById: (id: string | null | undefined) => Rank | undefined
  reloadSettings: () => Promise<void>
  reloadRanks: () => Promise<void>
}
const AppContext = createContext<AppCtx | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(SETTINGS_SEED)
  const [ranks, setRanks] = useState<Rank[]>(RANKS_SEED)

  const reloadSettings = useCallback(async () => {
    try {
      setSettings(await getSettings())
    } catch (e) {
      console.error(e)
    }
  }, [])
  const reloadRanks = useCallback(async () => {
    try {
      const r = await getRanks()
      if (r.length) setRanks(r)
    } catch (e) {
      console.error(e)
    }
  }, [])
  useEffect(() => {
    void reloadSettings()
    void reloadRanks()
  }, [reloadSettings, reloadRanks])

  const rankById = useCallback((id: string | null | undefined) => ranks.find((r) => r.id === id), [ranks])
  const value = useMemo(() => ({ settings, ranks, rankById, reloadSettings, reloadRanks }), [settings, ranks, rankById, reloadSettings, reloadRanks])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const c = useContext(AppContext)
  if (!c) throw new Error('useApp fuori da AppProvider')
  return c
}

// ------------------------------------------------------------ autenticazione e permessi
export interface Perms {
  base: boolean
  tesserino: boolean
  personale: boolean
  candidature: boolean
  prenotazioni: boolean
  provvedimenti: boolean
  forzaServizio: boolean
  ricercati: boolean
  creaAccount: boolean
  decidiCandidature: boolean
  contenuti: boolean
  documenti: boolean
  /** Sezione Amministrazione: dal grado più alto degli Ufficiali (Colonnello) in su. */
  admin: boolean
  /** Solo Generali: sospensioni, espulsioni, cancellazioni, Editor, struttura dei gradi. */
  generale: boolean
}

/** Ordine del grado più alto degli Ufficiali (livello 4): da lì in su si accede all'Amministrazione. Stessa regola di is_admin() nel database. */
export const ordineAdmin = (ranks: Rank[]) => Math.max(0, ...ranks.filter((r) => r.livello === 4).map((r) => r.ordine)) || Infinity
/** Ordine del grado Carabiniere: da lì in su si ha la matricola e quindi il tesserino. */
export const ordineTesserino = (ranks: Rank[]) => ranks.find((r) => r.id === 'carabiniere')?.ordine ?? 2

export function computePerms(level: number, isEditor: boolean, order = 0, ranks: Rank[] = RANKS_SEED): Perms {
  return {
    base: level >= 1,
    tesserino: level >= 1 && order >= ordineTesserino(ranks),
    personale: level >= 2,
    candidature: level >= 2,
    prenotazioni: level >= 2,
    provvedimenti: level >= 3,
    forzaServizio: level >= 3,
    ricercati: level >= 2,
    creaAccount: level >= 4,
    decidiCandidature: level >= 4,
    contenuti: level >= 4 || (level >= 1 && isEditor),
    documenti: level >= 4 || (level >= 1 && isEditor),
    admin: level >= 5 || (level === 4 && order >= ordineAdmin(ranks)),
    generale: level >= 5,
  }
}

interface AuthCtx {
  loading: boolean
  userId: string | null
  profile: Profile | null
  profileError: string | null
  rank: Rank | undefined
  level: number
  order: number
  perms: Perms
  refresh: () => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}
const AuthContext = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { rankById, ranks } = useApp()
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)

  const load = useCallback(async (uid: string | null) => {
    setUserId(uid)
    if (!uid) {
      setProfile(null)
      setLoading(false)
      return
    }
    try {
      setProfile(await getProfile(uid))
      setProfileError(null)
    } catch (e) {
      console.error(e)
      setProfile(null)
      setProfileError(e instanceof Error ? e.message : String(e))
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let alive = true
    void db.getUserId().then((uid) => {
      if (alive) void load(uid)
    })
    const off = db.onAuthChange((uid) => {
      if (alive) void load(uid)
    })
    return () => {
      alive = false
      off()
    }
  }, [load])

  const rank = rankById(profile?.rank_id)
  const attivo = profile?.stato === 'attivo'
  const level = attivo ? rank?.livello ?? 0 : 0
  const order = attivo ? rank?.ordine ?? 0 : 0
  const perms = useMemo(() => computePerms(level, !!profile?.is_editor, order, ranks), [level, profile?.is_editor, order, ranks])

  const value = useMemo<AuthCtx>(
    () => ({
      loading,
      userId,
      profile,
      profileError,
      rank,
      level,
      order,
      perms,
      refresh: () => load(userId),
      signIn: async (email, password) => {
        setLoading(true)
        try {
          await db.signIn(email, password)
          await load(await db.getUserId())
        } catch (e) {
          setLoading(false)
          throw e
        }
      },
      signOut: async () => {
        await db.signOut()
        await load(null)
      },
    }),
    [loading, userId, profile, profileError, rank, level, order, perms, load],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const c = useContext(AuthContext)
  if (!c) throw new Error('useAuth fuori da AuthProvider')
  return c
}

// ------------------------------------------------------------ caricamento dati asincrono
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const run = useCallback(async () => {
    setLoading(true)
    try {
      setData(await fn())
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  useEffect(() => {
    void run()
  }, [run])
  return { data, error, loading, reload: run, setData }
}
