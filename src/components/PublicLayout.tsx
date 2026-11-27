import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Lock, Menu, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react'
import { Loghi } from './Brand'
import { DemoBadge } from './DemoBadge'
import { useApp, useAuth } from '../lib/app'

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/prenotazioni', label: 'Prenotazioni' },
  { to: '/listini', label: 'Listini' },
  { to: '/bando', label: 'Bando' },
  { to: '/materiale-formativo', label: 'Materiale Formativo' },
  { to: '/ricercati', label: 'Ricercati' },
  { to: '/#gerarchia', label: 'Gerarchia', hash: true },
]

function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  const { profile } = useAuth()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [pathname, hash])

  const linkCls = (active: boolean) =>
    `relative px-2.5 py-2 text-[13px] font-semibold uppercase tracking-wider transition-colors ${
      active ? 'text-white after:absolute after:inset-x-2.5 after:-bottom-0.5 after:h-0.5 after:rounded after:bg-arma-500' : 'text-notte-100 hover:text-white'
    }`

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled || open ? 'border-b border-white/10 bg-notte-950/90 shadow-2xl shadow-black/30 backdrop-blur-lg' : 'bg-transparent'}`}>
      <div className="tricolore h-[3px] w-full" />
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8" aria-label="Navigazione principale">
        <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="Home">
          <Loghi size={38} />
          <div className="hidden leading-tight sm:block xl:hidden 2xl:block">
            <div className="font-display text-sm uppercase tracking-[0.18em] text-white">Carabinieri</div>
            <div className="font-serif text-[10px] tracking-[0.2em] text-oro-300 uppercase">Roma Sovrana RP</div>
          </div>
        </Link>

        <div className="hidden items-center xl:flex">
          {LINKS.map((l) =>
            l.hash ? (
              <Link key={l.to} to={l.to} className={linkCls(pathname === '/' && hash === '#gerarchia')}>
                {l.label}
              </Link>
            ) : (
              <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => linkCls(isActive && !(l.end && hash === '#gerarchia'))}>
                {l.label}
              </NavLink>
            ),
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={profile ? '/area-riservata' : '/area-riservata/login'}
            className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl border border-oro-500/50 bg-gradient-to-b from-oro-500/20 to-oro-600/10 px-3.5 py-2 text-[13px] font-semibold uppercase tracking-wider text-oro-200 shadow-lg shadow-black/30 transition hover:border-oro-400 hover:text-white"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            {profile ? <ShieldCheck className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            <span className="hidden sm:inline">Area Riservata</span>
          </Link>
          <button className="rounded-lg p-2 text-white hover:bg-white/10 xl:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Chiudi menu' : 'Apri menu'} aria-expanded={open}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-notte-950/95 px-4 pb-6 pt-2 xl:hidden">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="flex items-center justify-between border-b border-white/5 py-3.5 font-display text-lg uppercase tracking-wider text-slate-100">
              {l.label}
              <span className="h-1.5 w-1.5 rounded-full bg-arma-500" />
            </Link>
          ))}
        </div>
      )}
    </header>
  )
}

function Footer() {
  const { settings } = useApp()
  return (
    <footer className="relative mt-24 border-t border-white/10 bg-notte-950">
      <div className="tricolore absolute inset-x-0 top-0 h-[2px] opacity-70" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Loghi size={52} />
          <p className="mt-5 max-w-sm text-sm text-notte-200">{settings.chi_siamo}</p>
          <p className="mt-4 font-serif text-sm tracking-[0.25em] text-oro-300 uppercase">{settings.hero_motto}</p>
        </div>
        <div>
          <h3 className="mb-4 text-sm uppercase tracking-[0.2em] text-notte-200">Servizi</h3>
          <ul className="space-y-2 text-sm">
            {LINKS.slice(1).map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-slate-300 hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-sm uppercase tracking-[0.2em] text-notte-200">Contatti</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-arma-600 text-white">
                <Phone className="h-5 w-5" />
              </span>
              <div>
                <div className="text-xs uppercase tracking-wider text-notte-300">Emergenze in città</div>
                <div className="font-display text-2xl text-white">{settings.numero_emergenza}</div>
              </div>
            </div>
            {settings.discord_url && (
              <a href={settings.discord_url} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full justify-start">
                <MessageCircle className="h-4 w-4" /> Server Discord
              </a>
            )}
            <Link to="/area-riservata/login" className="btn-ghost w-full justify-start">
              <Lock className="h-4 w-4" /> Area Riservata
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-notte-300 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>Fazione roleplay del server Roma Sovrana RP — non affiliata all'Arma dei Carabinieri né ad alcun ente reale.</p>
          <p>© {new Date().getFullYear()} RSRP · Carabinieri</p>
        </div>
      </div>
    </footer>
  )
}

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <DemoBadge />
    </div>
  )
}
