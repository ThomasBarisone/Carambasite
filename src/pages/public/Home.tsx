import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarCheck, FileSignature, HandHeart, Megaphone, Phone, Receipt, Scale, ShieldCheck, Siren, Star, UserSearch } from 'lucide-react'
import { ScieTricolori } from '../../components/Brand'
import { Emblema, Toppa } from '../../components/Emblema'
import { Icon } from '../../components/Icon'
import { Insegna } from '../../components/Insegna'
import { useApp, useAsync } from '../../lib/app'
import { getComunicati, getRicercati, publicGerarchia } from '../../lib/api'
import { dataBreve, euro } from '../../lib/format'
import { LIVELLI } from '../../lib/types'

function SkylineRoma({ className = '' }: { className?: string }) {
  // profilo stilizzato di Roma: San Pietro, campanile, Colosseo, Vittoriano, pini marittimi
  const pino = (x: number, h: number, w: number) => (
    <g key={x}>
      <rect x={x - 3} y={220 - h} width={6} height={h} />
      <ellipse cx={x} cy={220 - h} rx={w} ry={w * 0.32} />
      <ellipse cx={x - w * 0.35} cy={220 - h + 6} rx={w * 0.6} ry={w * 0.22} />
    </g>
  )
  return (
    <svg viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <g fill="currentColor">
        <rect x={0} y={192} width={1440} height={28} />
        {/* palazzi */}
        <rect x={0} y={168} width={70} height={30} />
        <rect x={60} y={176} width={90} height={22} />
        <rect x={150} y={160} width={50} height={40} />
        {/* San Pietro */}
        <rect x={196} y={150} width={110} height={44} />
        <rect x={214} y={132} width={74} height={20} />
        <path d="M212 134 A39 44 0 0 1 290 134 Z" />
        <rect x={246} y={80} width={10} height={14} />
        <rect x={250} y={70} width={2} height={12} />
        <rect x={246} y={74} width={10} height={2} />
        <rect x={306} y={170} width={80} height={26} />
        {/* campanile */}
        <rect x={392} y={108} width={22} height={88} />
        <path d="M390 110 L403 84 L416 110 Z" />
        <rect x={414} y={164} width={90} height={32} />
        {/* Colosseo */}
        <path d="M520 196 V124 Q640 100 770 124 V196 Z" />
        {/* Vittoriano */}
        <rect x={800} y={178} width={50} height={18} />
        <rect x={850} y={150} width={230} height={46} />
        <rect x={866} y={122} width={198} height={30} />
        <rect x={866} y={104} width={26} height={18} />
        <rect x={1038} y={104} width={26} height={18} />
        <rect x={1080} y={170} width={60} height={26} />
        {/* cupola */}
        <rect x={1150} y={160} width={64} height={36} />
        <path d="M1154 162 A28 32 0 0 1 1210 162 Z" />
        <rect x={1179} y={120} width={6} height={12} />
        <rect x={1214} y={176} width={226} height={20} />
        {[60, 470, 1270, 1330, 1395].map((x, i) => pino(x, [64, 70, 58, 72, 60][i], [34, 40, 32, 42, 30][i]))}
      </g>
      <g fill="#060d1e" opacity={0.55}>
        {Array.from({ length: 11 }).map((_, i) => (
          <rect key={`a${i}`} x={532 + i * 21} y={134} width={11} height={16} rx={5.5} />
        ))}
        {Array.from({ length: 11 }).map((_, i) => (
          <rect key={`b${i}`} x={532 + i * 21} y={160} width={11} height={18} rx={5.5} />
        ))}
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={`c${i}`} x={874 + i * 16} y={127} width={5} height={22} />
        ))}
      </g>
    </svg>
  )
}

function Hero() {
  const { settings } = useApp()
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden">
      {settings.hero_immagine ? (
        <img src={settings.hero_immagine} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : null}
      <div className={`absolute inset-0 ${settings.hero_immagine ? 'bg-notte-950/75' : 'bg-gradient-to-b from-[#0b1a3b] via-notte-950 to-notte-950'}`} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(255,255,255,0.08),transparent_55%)]" />
      <ScieTricolori className="absolute inset-0 h-full w-full opacity-80" />
      <SkylineRoma className="absolute inset-x-0 bottom-0 h-40 w-full text-notte-900/90 sm:h-56" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-notte-950 to-transparent" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col items-center px-4 pb-28 pt-28 text-center sm:px-6 lg:px-8">
        <div className="relative animate-fade-up">
          <div className="absolute inset-0 -z-10 scale-125 rounded-full bg-arma-500/20 blur-3xl" />
          <img src="/img/carabinieri-logo-light.png" alt="Arma dei Carabinieri" className="h-40 w-auto drop-shadow-[0_10px_40px_rgba(0,0,0,0.6)] sm:h-52" />
        </div>
        <div className="mt-6 flex animate-fade-up items-center gap-3" style={{ animationDelay: '100ms' }}>
          <span className="h-px w-10 bg-oro-400/60 sm:w-16" />
          <span className="font-serif text-xs tracking-[0.35em] text-oro-300 uppercase sm:text-sm">{settings.hero_sottotitolo}</span>
          <span className="h-px w-10 bg-oro-400/60 sm:w-16" />
        </div>
        <h1 className="mt-4 animate-fade-up text-5xl uppercase leading-[0.95] sm:text-7xl md:text-8xl" style={{ animationDelay: '180ms' }}>
          {settings.hero_titolo}
        </h1>
        <p className="mt-5 animate-fade-up font-serif text-xl tracking-[0.25em] text-white/90 uppercase sm:text-2xl" style={{ animationDelay: '260ms' }}>
          {settings.hero_motto}
        </p>
        <div className="mt-9 flex animate-fade-up flex-col gap-3 sm:flex-row" style={{ animationDelay: '340ms' }}>
          <Link to="/bando" className="btn-primary px-6 py-3 text-base">
            <FileSignature className="h-5 w-5" /> Arruolati
          </Link>
          <Link to="/prenotazioni" className="btn-ghost px-6 py-3 text-base">
            <CalendarCheck className="h-5 w-5" /> Prenota un appuntamento
          </Link>
        </div>
        <Link
          to="/bando"
          className={`mt-6 inline-flex animate-fade-up items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider ${
            settings.bando_aperto ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200' : 'border-white/15 bg-white/5 text-notte-200'
          }`}
          style={{ animationDelay: '420ms' }}
        >
          <span className={`h-2 w-2 rounded-full ${settings.bando_aperto ? 'animate-pulse-soft bg-emerald-400' : 'bg-notte-300'}`} />
          Bando di arruolamento {settings.bando_aperto ? 'aperto' : 'chiuso'}
        </Link>
      </div>

    </section>
  )
}

// Numero di sezione automatico (contatore CSS): le sezioni vuote non vengono contate
function SectionTitle({ eyebrow, title, children, id }: { n?: string; eyebrow: string; title: string; children?: ReactNode; id?: string }) {
  return (
    <div id={id} className="conta-sezione relative mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="relative pt-6">
        <span aria-hidden className="numero-sezione numero-auto absolute -left-2 -top-6 text-[104px] sm:text-[128px]" />
        <div className="relative mb-3 flex items-center gap-3">
          <span className="doppia-banda-v" />
          <span className="numero-auto font-display text-sm tracking-[0.25em] text-oro-300" />
          <span className="h-px w-8 bg-oro-400/40" />
          <span className="font-serif text-xs tracking-[0.3em] text-notte-100 uppercase">{eyebrow}</span>
        </div>
        <h2 className="relative text-4xl uppercase sm:text-5xl">{title}</h2>
      </div>
      {children}
    </div>
  )
}

function Servizi() {
  const { settings } = useApp()
  const cards = [
    { to: '/prenotazioni', icon: <CalendarCheck className="h-5 w-5" />, title: 'Prenotazioni', text: 'Colloqui, denunce e appuntamenti al Comando per gli attestati.' },
    { to: '/listini', icon: <Receipt className="h-5 w-5" />, title: 'Listini', text: 'Codice penale, codice della strada e prezzi degli attestati.' },
    { to: '/bando', icon: <FileSignature className="h-5 w-5" />, title: 'Lavora con noi', text: settings.bando_aperto ? 'Il bando è aperto: invia la tua candidatura.' : 'Il bando è chiuso: segui i comunicati.' },
    { to: '/materiale-formativo', icon: <Scale className="h-5 w-5" />, title: 'Formazione', text: 'Storia, gradi, reparti, procedure e direttive della Procura.' },
  ]
  return (
    <section id="servizi" className="relative z-10 mx-auto -mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => (
          <Link key={c.to} to={c.to} className="card card-hover group relative overflow-hidden p-6 pl-8" style={{ animationDelay: `${i * 60}ms` }}>
            <span className="doppia-banda-v absolute left-0 top-6 h-14" />
            <span aria-hidden className="numero-sezione absolute -bottom-3 right-3 text-[88px] transition group-hover:[-webkit-text-stroke-color:rgba(223,189,82,0.35)]">
              {String(i + 1).padStart(2, '0')}
            </span>
            <Emblema size={46} tono={i % 2 ? 'notte' : 'arma'}>
              {c.icon}
            </Emblema>
            <h3 className="mt-4 text-xl uppercase tracking-wider">{c.title}</h3>
            <p className="relative mt-1.5 text-sm text-notte-200">{c.text}</p>
            <span className="mt-5 inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.2em] text-arma-300 transition group-hover:gap-3 group-hover:text-oro-300">
              Accedi <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function ChiSiamo() {
  const { settings } = useApp()
  const valori = [
    { icon: <ShieldCheck className="h-5 w-5" />, t: 'Disciplina', d: 'Rispetto della catena di comando e delle regole.' },
    { icon: <Star className="h-5 w-5" />, t: 'Onore', d: 'La divisa si porta con orgoglio e responsabilità.' },
    { icon: <Siren className="h-5 w-5" />, t: 'Pronto intervento', d: 'Pattuglie PMZ operative su tutto il territorio.' },
    { icon: <HandHeart className="h-5 w-5" />, t: 'Vicinanza', d: 'Al servizio dei cittadini di Roma Sovrana.' },
  ]
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <SectionTitle n="01" eyebrow="Chi siamo" title="Al servizio della città" />
          <p className="text-lg leading-relaxed text-notte-100">{settings.chi_siamo}</p>
          <div className="card mt-8 flex items-center gap-5 p-5 [--edge:rgba(212,32,60,0.45)]">
            <Emblema size={52}>
              <Phone className="h-6 w-6" />
            </Emblema>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-arma-200">Emergenza in città</div>
              <div className="font-display text-4xl text-white">{settings.numero_emergenza}</div>
            </div>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {valori.map((v, i) => (
            <div key={v.t} className={`card p-6 ${i % 2 ? 'sm:translate-y-8' : ''}`}>
              <Emblema size={40} tono="notte" stitched>
                {v.icon}
              </Emblema>
              <h3 className="mt-3 text-lg uppercase tracking-wider">{v.t}</h3>
              <p className="mt-1 text-sm text-notte-200">{v.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Comunicati() {
  const { data } = useAsync(() => getComunicati(true), [])
  const list = (data ?? []).slice(0, 3)
  if (!list.length) return null
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTitle n="02" eyebrow="Dal Comando" title="Comunicati" />
      <div className="grid gap-5 md:grid-cols-3">
        {list.map((c, i) => (
          <article key={c.id} className={`card relative flex flex-col p-6 pl-8 ${i === 0 && c.in_evidenza ? '[--edge:rgba(223,189,82,0.5)]' : ''}`}>
            <span className="doppia-banda-v absolute left-0 top-6" />
            <div className="mb-3 flex items-center gap-2 text-xs text-notte-300">
              <Megaphone className="h-4 w-4 text-arma-400" />
              {dataBreve(c.created_at)}
              {c.in_evidenza && <span className="chip ml-auto bg-oro-500/15 text-oro-300">In evidenza</span>}
            </div>
            <h3 className="text-xl uppercase leading-tight">{c.titolo}</h3>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-notte-100">{c.testo}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function Reparti() {
  const { settings } = useApp()
  if (!settings.reparti?.length) return null
  return (
    <section className="relative my-12 overflow-hidden border-y border-white/10 bg-notte-900/50 py-24">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_left,rgba(201,162,39,0.08),transparent_50%)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionTitle n="03" eyebrow="La nostra struttura" title="I reparti">
          <Link to="/materiale-formativo#reparti" className="btn-ghost btn-sm self-start sm:self-auto">
            Scopri di più <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {settings.reparti.map((r) => (
            <div key={r.sigla + r.titolo} className="card card-hover group flex flex-col items-center p-6 text-center">
              <div className="transition duration-500 group-hover:-rotate-3 group-hover:scale-105">
                <Toppa sigla={r.sigla} icon={<Icon name={r.icona} className="h-7 w-7" />} size={112} />
              </div>
              <h3 className="mt-5 text-sm uppercase tracking-wider text-white">{r.titolo}</h3>
              <span className="doppia-banda my-3 w-10 [clip-path:none]" />
              <p className="text-sm text-notte-200">{r.descrizione}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function RicercatiPreview() {
  const { data } = useAsync(getRicercati, [])
  const list = (data ?? []).filter((r) => r.stato === 'ricercato').slice(0, 3)
  if (!list.length) return null
  const col = { bassa: 'bg-emerald-500/15 text-emerald-300', media: 'bg-oro-500/15 text-oro-300', alta: 'bg-arma-600/20 text-arma-300', estrema: 'bg-arma-600 text-white' }
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTitle n="04" eyebrow="Avviso alla cittadinanza" title="I più ricercati">
        <Link to="/ricercati" className="btn-ghost btn-sm self-start sm:self-auto">
          Tutti i ricercati <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </SectionTitle>
      <div className="grid gap-5 md:grid-cols-3">
        {list.map((r) => (
          <div key={r.id} className="card flex gap-4 overflow-hidden p-4">
            <div className="grid h-28 w-24 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/10 bg-notte-950">
              {r.foto_url ? <img src={r.foto_url} alt="" className="h-full w-full object-cover" /> : <UserSearch className="h-10 w-10 text-notte-400" />}
            </div>
            <div className="min-w-0">
              <span className={`chip ${col[r.pericolosita]}`}>Pericolosità {r.pericolosita}</span>
              <h3 className="mt-2 truncate text-lg uppercase">
                {r.nome} {r.cognome}
              </h3>
              {r.alias && <div className="text-xs text-notte-300">detto {r.alias}</div>}
              {r.taglia ? <div className="mt-1 font-display text-xl text-oro-300">Taglia {euro(r.taglia)}</div> : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Galleria() {
  const { settings } = useApp()
  if (!settings.galleria?.length) return null
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTitle n="05" eyebrow="In servizio" title="Galleria" />
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {settings.galleria.map((f, i) => (
          <figure key={i} className="group relative mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-white/10">
            <img src={f.url} alt={f.didascalia} loading="lazy" className="w-full transition duration-500 group-hover:scale-105" />
            {f.didascalia && <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-sm text-white">{f.didascalia}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  )
}

function BandoCta() {
  const { settings } = useApp()
  if (!settings.bando_aperto) return null
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="chamfer relative overflow-hidden bg-gradient-to-br from-arma-600 via-arma-700 to-notte-900 p-8 sm:p-12 [--cut:34px]">
        <div className="absolute inset-y-0 right-[18%] hidden w-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.12)_0_8px,transparent_8px_14px,rgba(255,255,255,0.12)_14px_22px)] md:block" />
        <img src="/img/carabinieri-logo-light.png" alt="" className="pointer-events-none absolute -right-10 -top-6 h-72 opacity-10" />
        <div className="relative max-w-2xl">
          <div className="font-serif text-xs tracking-[0.3em] text-oro-200 uppercase">Bando aperto</div>
          <h2 className="mt-2 text-3xl uppercase sm:text-5xl">Entra nell'Arma</h2>
          <p className="mt-4 text-white/85">{settings.bando_testo}</p>
          <Link to="/bando" className="btn-gold mt-7 px-6 py-3 text-base">
            <FileSignature className="h-5 w-5" /> Invia la candidatura
          </Link>
        </div>
      </div>
    </section>
  )
}

function Gerarchia() {
  const { rankById } = useApp()
  const { data, loading } = useAsync(publicGerarchia, [])
  const people = data ?? []
  const livelli = [...LIVELLI].reverse()
  return (
    <section className="relative mt-12 overflow-hidden border-t border-white/10 bg-gradient-to-b from-notte-900/60 to-notte-950 py-24">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionTitle n="06" id="gerarchia" eyebrow="Catena di comando" title="Gerarchia" />
        {loading ? (
          <div className="h-40" />
        ) : !people.length ? (
          <div className="card relative overflow-hidden p-8 sm:p-10">
            <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-5">
                <Emblema size={58} tono="notte" stitched>
                  <ShieldCheck className="h-6 w-6" />
                </Emblema>
                <div>
                  <h3 className="text-2xl uppercase">Organigramma in aggiornamento</h3>
                  <p className="mt-1 max-w-xl text-sm text-notte-200">I militari compariranno qui con il loro grado non appena il Comando li avrà arruolati.</p>
                </div>
              </div>
              <div className="flex items-end gap-3 opacity-60" aria-hidden>
                {['chev-red-2', 'chev-silver-3', 'lgt', 'tower-3', 'gen-cg'].map((c) => (
                  <Insegna key={c} code={c} size={64} />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {livelli.map((l) => {
              const group = people.filter((p) => rankById(p.rank_id)?.livello === l.id)
              if (!group.length) return null
              return (
                <div key={l.id}>
                  <div className="mb-4 flex items-center gap-4">
                    <h3 className="text-lg uppercase tracking-[0.2em] text-oro-300">{l.nome}</h3>
                    <span className="h-px flex-1 bg-gradient-to-r from-oro-500/40 to-transparent" />
                    <span className="text-xs text-notte-300">{group.length}</span>
                  </div>
                  <div className={`grid gap-3 ${l.id >= 4 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
                    {group.map((p) => {
                      const r = rankById(p.rank_id)
                      return (
                        <div key={p.id} className="card flex items-center gap-3 p-3 pr-4">
                          <div className="grid h-16 w-12 shrink-0 place-items-center">
                            <Insegna code={r?.insegna ?? 'plain'} size={60} title={r?.nome} />
                          </div>
                          {p.foto_url && <img src={p.foto_url} alt="" className="h-11 w-11 shrink-0 rounded-full border border-white/15 object-cover" />}
                          <div className="min-w-0">
                            <div className="truncate text-[11px] font-semibold uppercase tracking-wider text-oro-300">{r?.nome}</div>
                            <div className="truncate font-display text-lg uppercase text-white">
                              {p.nome} {p.cognome}
                            </div>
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
    </section>
  )
}

export default function Home() {
  return (
    <div className="[counter-reset:sezione]">
      <Hero />
      <Servizi />
      <ChiSiamo />
      <Comunicati />
      <Reparti />
      <RicercatiPreview />
      <Galleria />
      <BandoCta />
      <Gerarchia />
    </div>
  )
}
