import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  BarChart3, BookMarked, Calculator, CalendarCheck, ChevronsUp, ClipboardList, Contact, FileSignature, FileText, FolderOpen,
  Globe, History, IdCard, LayoutDashboard, LogOut, Megaphone, Menu, Newspaper, Radio, Receipt, ScrollText, Settings, ShieldAlert,
  UserSearch, Users, X,
} from 'lucide-react'
import { Loghi } from '../../components/Brand'
import { Icon } from '../../components/Icon'
import { Insegna } from '../../components/Insegna'
import { DemoBadge } from '../../components/DemoBadge'
import { Loading } from '../../components/ui'
import { dashboardStats, getSections } from '../../lib/api'
import { useAsync, useAuth } from '../../lib/app'
import { ServiceButton, ServiceProvider, useService } from './service'

interface Item {
  to: string
  label: string
  icon: ReactNode
  badge?: number
  end?: boolean
}

function NavGroup({ title, items }: { title: string; items: Item[] }) {
  if (!items.length) return null
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-2 px-3 font-display text-[11px] uppercase tracking-[0.22em] text-notte-300">
        <span className="h-px w-3 bg-arma-500" />
        {title}
      </div>
      <div className="space-y-0.5">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.end}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-none px-3 py-2 text-sm font-medium transition ${
                isActive ? 'bg-gradient-to-r from-arma-600/30 to-transparent text-white shadow-[inset_3px_0_0_var(--color-arma-500)]' : 'text-notte-100 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={isActive ? 'text-arma-300' : 'text-notte-300 group-hover:text-notte-100'}>{it.icon}</span>
                <span className="flex-1 truncate">{it.label}</span>
                {!!it.badge && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-arma-600 px-1.5 text-[10px] font-bold text-white">{it.badge}</span>}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </div>
  )
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { profile, rank, perms, signOut, level } = useAuth()
  const { open } = useService()
  const { pathname } = useLocation()
  const { data: sezioni } = useAsync(() => getSections('riservata'), [level])
  const { data: stats, reload } = useAsync(dashboardStats, [])
  // Aggiorna i contatori a ogni cambio pagina (la chiusura del menu mobile la gestisce Shell).
  useEffect(() => {
    const t = setTimeout(() => void reload(), 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const ic = 'h-[18px] w-[18px]'
  const base = '/area-riservata'
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pb-4 pt-5">
        <Link to="/" title="Vai al sito">
          <Loghi size={34} />
        </Link>
      </div>
      <Link to={perms.tesserino ? `${base}/tesserino` : base} className="card card-hover mx-3 mb-4 flex items-center gap-3 p-3 [--cut:12px]">
        <div className="relative grid h-14 w-10 shrink-0 place-items-center">
          <Insegna code={rank?.insegna ?? 'plain'} size={54} title={rank?.nome} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[10px] font-semibold uppercase tracking-wider text-oro-300">{rank?.nome}</div>
          <div className="truncate font-display text-base uppercase text-white">
            {profile?.nome} {profile?.cognome}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-notte-300">
            <span className={`h-1.5 w-1.5 rounded-full ${open ? 'bg-emerald-400' : 'bg-notte-400'}`} />
            {open ? `In servizio · ${open.unit}` : 'Fuori servizio'}
            {profile?.is_editor && <span className="ml-auto rounded bg-oro-500/20 px-1 text-[9px] font-bold uppercase text-oro-300">Editor</span>}
          </div>
        </div>
      </Link>

      <nav
        className="flex-1 space-y-5 overflow-y-auto px-3 pb-4"
        aria-label="Area riservata"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) onNavigate?.()
        }}
      >
        <NavGroup
          title="Generale"
          items={[
            { to: base, label: 'Dashboard', icon: <LayoutDashboard className={ic} />, end: true },
            { to: `${base}/servizio`, label: 'Le mie ore', icon: <History className={ic} /> },
            ...(perms.tesserino ? [{ to: `${base}/tesserino`, label: 'Tesserino', icon: <IdCard className={ic} /> }] : []),
            { to: `${base}/bacheca`, label: 'Bacheca', icon: <Newspaper className={ic} /> },
            { to: `${base}/rubrica`, label: 'Rubrica', icon: <Contact className={ic} /> },
          ]}
        />
        <NavGroup
          title="Operativo"
          items={[
            { to: `${base}/calcolatore`, label: 'Calcolatore sanzioni', icon: <Calculator className={ic} /> },
            { to: `${base}/verbali`, label: 'Verbali', icon: <ScrollText className={ic} /> },
            { to: `${base}/documenti`, label: 'Documenti', icon: <FolderOpen className={ic} /> },
          ]}
        />
        <NavGroup title="Sezioni" items={(sezioni ?? []).map((s) => ({ to: `${base}/sezione/${s.slug}`, label: s.titolo, icon: <Icon name={s.icona} className={ic} /> }))} />
        <NavGroup
          title="Comando"
          items={[
            ...(perms.personale ? [{ to: `${base}/personale`, label: 'Personale', icon: <Users className={ic} /> }] : []),
            ...(perms.candidature ? [{ to: `${base}/candidature`, label: 'Candidature', icon: <FileSignature className={ic} />, badge: stats?.candidature_nuove }] : []),
            ...(perms.prenotazioni ? [{ to: `${base}/prenotazioni`, label: 'Prenotazioni', icon: <CalendarCheck className={ic} />, badge: stats?.prenotazioni_nuove }] : []),
            ...(perms.ricercati ? [{ to: `${base}/ricercati`, label: 'Ricercati', icon: <UserSearch className={ic} /> }] : []),
          ]}
        />
        <NavGroup
          title="Contenuti"
          items={
            perms.contenuti
              ? [
                  { to: `${base}/listini`, label: 'Listini', icon: <Receipt className={ic} /> },
                  { to: `${base}/comunicati`, label: 'Comunicati', icon: <Megaphone className={ic} /> },
                  { to: `${base}/sito`, label: 'Sito pubblico', icon: <Globe className={ic} /> },
                  { to: `${base}/formazione`, label: 'Materiale formativo', icon: <BookMarked className={ic} /> },
                ]
              : []
          }
        />
        <NavGroup
          title="Amministrazione"
          items={
            perms.admin
              ? [
                  { to: `${base}/admin/gradi`, label: 'Gradi', icon: <ChevronsUp className={ic} /> },
                  { to: `${base}/admin/unita`, label: 'Canali di servizio', icon: <Radio className={ic} /> },
                  { to: `${base}/admin/sezioni`, label: 'Sezioni', icon: <FileText className={ic} /> },
                  { to: `${base}/admin/impostazioni`, label: 'Impostazioni', icon: <Settings className={ic} /> },
                  { to: `${base}/admin/registro`, label: 'Registro attività', icon: <ClipboardList className={ic} /> },
                  { to: `${base}/admin/statistiche`, label: 'Statistiche', icon: <BarChart3 className={ic} /> },
                ]
              : []
          }
        />
      </nav>
      <div className="space-y-1 border-t border-white/10 p-3">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-notte-100 hover:bg-white/5 hover:text-white">
          <Globe className={ic} /> Torna al sito
        </Link>
        <button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-arma-300 hover:bg-arma-600/15 hover:text-white">
          <LogOut className={ic} /> Esci
        </button>
      </div>
    </div>
  )
}

function Shell() {
  const [drawer, setDrawer] = useState(false)
  const { pathname } = useLocation()
  // Chiude il menu mobile quando si cambia pagina. Prima lo chiudeva la Sidebar appena montata,
  // quindi il menu si apriva e si richiudeva subito.
  useEffect(() => setDrawer(false), [pathname])
  useEffect(() => {
    if (!drawer) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false)
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [drawer])
  return (
    <div className="min-h-screen bg-notte-950">
      <div className="tricolore fixed inset-x-0 top-0 z-50 h-[3px]" />
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-white/10 bg-notte-900/80 pt-[3px] backdrop-blur-lg lg:block">
        <Sidebar />
      </aside>
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-[85%] max-w-xs border-r border-white/10 bg-notte-900 pt-[3px] shadow-2xl" role="dialog" aria-modal="true" aria-label="Menu">
            <button className="absolute right-3 top-5 rounded-lg p-1.5 text-notte-200 hover:bg-white/10" onClick={() => setDrawer(false)} aria-label="Chiudi menu">
              <X className="h-5 w-5" />
            </button>
            <Sidebar onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}
      <div className="lg:pl-72">
        <header className="sticky top-[3px] z-30 flex h-16 items-center justify-between gap-3 border-b border-white/10 bg-notte-950/95 px-4 lg:bg-notte-950/85 lg:backdrop-blur-lg sm:px-6">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 text-white hover:bg-white/10 lg:hidden" onClick={() => setDrawer(true)} aria-label="Apri menu" aria-expanded={drawer}>
              <Menu className="h-6 w-6" />
            </button>
            <div className="hidden font-serif text-xs tracking-[0.3em] text-oro-300 uppercase sm:block">Area Riservata</div>
          </div>
          <ServiceButton />
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
      <DemoBadge side="right" />
    </div>
  )
}

export function AreaLayout() {
  const { loading, userId, profile, profileError, signOut } = useAuth()
  if (loading) return <div className="min-h-screen bg-notte-950 pt-32"><Loading label="Verifica credenziali…" /></div>
  if (!userId) return <Navigate to="/area-riservata/login" replace />
  if (!profile || profile.stato !== 'attivo') {
    const msg = !profile
      ? profileError
        ? `Il profilo non si è potuto caricare dal database: ${profileError.replace(/\.+$/, '')}. Se sei l'amministratore, lancia supabase/correzione_accesso.sql nel SQL Editor di Supabase.`
        : 'Questo account non è associato a nessun militare. Contatta il Comando.'
      : profile.stato === 'sospeso'
        ? 'Il tuo account è stato sospeso dal Comando. Contatta un Generale per maggiori informazioni.'
        : 'Questo account è stato congedato dal Comando e non ha più accesso all\'area riservata.'
    return (
      <div className="flex min-h-screen items-center justify-center bg-notte-950 px-4">
        <div className="card max-w-md p-8 text-center">
          <ShieldAlert className="mx-auto h-14 w-14 text-arma-400" />
          <h1 className="mt-4 text-2xl uppercase">Accesso non consentito</h1>
          <p className="mt-2 text-notte-100">{msg}</p>
          <div className="mt-6 flex justify-center gap-2">
            <Link to="/" className="btn-ghost">
              Torna al sito
            </Link>
            <button className="btn-primary" onClick={signOut}>
              <LogOut className="h-4 w-4" /> Esci
            </button>
          </div>
        </div>
      </div>
    )
  }
  return (
    <ServiceProvider>
      <Shell />
    </ServiceProvider>
  )
}

export function Guard({ allow, children }: { allow: boolean; children: ReactNode }) {
  if (!allow)
    return (
      <div className="card mx-auto mt-10 max-w-lg p-8 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-arma-400" />
        <h2 className="mt-3 text-xl uppercase">Accesso negato</h2>
        <p className="mt-2 text-sm text-notte-200">Il tuo grado non consente di visualizzare questa sezione.</p>
        <Link to="/area-riservata" className="btn-ghost mt-5">
          Torna alla dashboard
        </Link>
      </div>
    )
  return <>{children}</>
}
