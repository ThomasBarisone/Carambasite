import { useState } from 'react'
import { CheckCircle2, Copy, FileSearch, Gamepad2, Lock, Send, UserRound } from 'lucide-react'
import { PageHero } from '../../components/Brand'
import { Field, useUi } from '../../components/ui'
import { applicationStatus, submitApplication } from '../../lib/api'
import { useApp } from '../../lib/app'
import { dataBreve } from '../../lib/format'
import type { CandidaturaInput, StatoCandidatura, StatoPratica } from '../../lib/types'

export const STATI_CANDIDATURA: Record<StatoCandidatura, { label: string; cls: string }> = {
  in_attesa: { label: 'In attesa', cls: 'bg-white/10 text-slate-200' },
  in_valutazione: { label: 'In valutazione', cls: 'bg-sky-500/15 text-sky-300' },
  colloquio: { label: 'Colloquio', cls: 'bg-oro-500/15 text-oro-300' },
  accettata: { label: 'Accettata', cls: 'bg-emerald-500/15 text-emerald-300' },
  respinta: { label: 'Respinta', cls: 'bg-arma-600/20 text-arma-300' },
}

const vuoto: CandidaturaInput = {
  ooc_nome: '', ooc_eta: 18, ooc_maturita: 7, discord: '',
  ic_nome: '', ic_cognome: '', ic_eta: 25, ic_laurea: '', ic_fedina: 'pulita', ic_porto_armi: false,
  ic_perche: '', ic_descrizione: '', ic_perche_noi: '',
}

function Sezione({ icon, title, sub, children }: { icon: React.ReactNode; title: string; sub: string; children: React.ReactNode }) {
  return (
    <fieldset className="card p-6 sm:p-8">
      <legend className="sr-only">{title}</legend>
      <div className="mb-6 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-arma-600 text-white">{icon}</div>
        <div>
          <h2 className="text-xl uppercase">{title}</h2>
          <p className="text-xs text-notte-300">{sub}</p>
        </div>
      </div>
      <div className="space-y-5">{children}</div>
    </fieldset>
  )
}

function SceltaSiNo({ value, onChange, si, no }: { value: boolean; onChange: (v: boolean) => void; si: string; no: string }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {[true, false].map((v) => (
        <button
          key={String(v)}
          type="button"
          onClick={() => onChange(v)}
          className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${value === v ? 'border-arma-500 bg-arma-600/25 text-white' : 'border-white/10 text-notte-100 hover:border-white/25'}`}
        >
          {v ? si : no}
        </button>
      ))}
    </div>
  )
}

function VerificaPratica() {
  const [codice, setCodice] = useState('')
  const [res, setRes] = useState<StatoPratica | null | undefined>(undefined)
  const [loading, setLoading] = useState(false)
  const { toast } = useUi()
  const cerca = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      setRes(await applicationStatus(codice))
    } catch (err) {
      toast(err instanceof Error ? err.message : String(err), 'err')
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="card p-6">
      <div className="flex items-center gap-2">
        <FileSearch className="h-5 w-5 text-oro-300" />
        <h3 className="text-lg uppercase">Stato della pratica</h3>
      </div>
      <p className="mt-1 text-sm text-notte-200">Inserisci il codice ricevuto dopo l'invio.</p>
      <form onSubmit={cerca} className="mt-4 flex gap-2">
        <input className="input font-mono uppercase" placeholder="RSRP-XXXXXX" value={codice} onChange={(e) => setCodice(e.target.value)} required aria-label="Codice pratica" />
        <button className="btn-gold shrink-0" disabled={loading}>
          Verifica
        </button>
      </form>
      {res === null && <p className="mt-4 text-sm text-arma-300">Nessuna pratica trovata con questo codice.</p>}
      {res && (
        <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-white">
              {res.ic_nome} {res.ic_cognome}
            </span>
            <span className={`chip ${STATI_CANDIDATURA[res.stato].cls}`}>{STATI_CANDIDATURA[res.stato].label}</span>
          </div>
          <div className="mt-1 text-xs text-notte-300">
            Inviata il {dataBreve(res.created_at)} · aggiornata il {dataBreve(res.updated_at)}
          </div>
          {res.messaggio_pubblico && <p className="mt-3 rounded-lg bg-oro-500/10 px-3 py-2 text-sm text-oro-100">{res.messaggio_pubblico}</p>}
        </div>
      )}
    </div>
  )
}

export default function Bando() {
  const { settings } = useApp()
  const [f, setF] = useState<CandidaturaInput>(vuoto)
  const [sending, setSending] = useState(false)
  const [codice, setCodice] = useState<string | null>(null)
  const { toast } = useUi()
  const set = <K extends keyof CandidaturaInput>(k: K, v: CandidaturaInput[K]) => setF((x) => ({ ...x, [k]: v }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      const c = await submitApplication(f)
      setCodice(c)
      setF(vuoto)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      toast(err instanceof Error ? err.message : String(err), 'err')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <PageHero eyebrow="Lavora con noi" title="Bando di arruolamento" subtitle={settings.bando_testo}>
        <div className={`mt-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider ${settings.bando_aperto ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200' : 'border-white/15 bg-white/5 text-notte-200'}`}>
          <span className={`h-2 w-2 rounded-full ${settings.bando_aperto ? 'animate-pulse-soft bg-emerald-400' : 'bg-notte-300'}`} />
          Bando {settings.bando_aperto ? 'aperto' : 'chiuso'}
        </div>
      </PageHero>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        <div className="space-y-6">
          {codice ? (
            <div className="card flex flex-col items-center px-6 py-12 text-center">
              <CheckCircle2 className="h-16 w-16 text-emerald-400" />
              <h2 className="mt-4 text-3xl uppercase">Candidatura inviata!</h2>
              <p className="mt-2 max-w-md text-notte-100">Il Comando valuterà la tua candidatura. Conserva questo codice per controllarne lo stato: ti contatteremo su Discord.</p>
              <button
                className="mt-6 flex items-center gap-3 rounded-2xl border border-oro-500/40 bg-oro-500/10 px-8 py-4 font-display text-3xl tracking-[0.2em] text-oro-200 hover:bg-oro-500/20"
                onClick={() => {
                  void navigator.clipboard?.writeText(codice)
                  toast('Codice copiato')
                }}
              >
                {codice} <Copy className="h-5 w-5" />
              </button>
              <button className="btn-ghost mt-8" onClick={() => setCodice(null)}>
                Torna al bando
              </button>
            </div>
          ) : !settings.bando_aperto ? (
            <div className="card flex flex-col items-center px-6 py-16 text-center">
              <Lock className="h-14 w-14 text-notte-300" />
              <h2 className="mt-4 text-2xl uppercase">Il bando è chiuso</h2>
              <p className="mt-2 max-w-md text-notte-100">Al momento non stiamo accettando nuove candidature. Segui i comunicati in home e il nostro Discord per sapere quando riaprirà.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-6">
              <Sezione icon={<Gamepad2 className="h-5 w-5" />} title="Parte OOC" sub="Out of character — informazioni su di te come giocatore">
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Nome *">
                    <input className="input" value={f.ooc_nome} onChange={(e) => set('ooc_nome', e.target.value)} required maxLength={60} />
                  </Field>
                  <Field label="Età *">
                    <input type="number" min={12} max={99} className="input" value={f.ooc_eta} onChange={(e) => set('ooc_eta', Number(e.target.value))} required />
                  </Field>
                  <Field label="Discord *" hint="Per ricontattarti">
                    <input className="input" value={f.discord} onChange={(e) => set('discord', e.target.value)} required maxLength={60} placeholder="nomeutente" />
                  </Field>
                </div>
                <div>
                  <span className="label">Maturità (da 1 a 10) *</span>
                  <div className="grid grid-cols-10 gap-1.5">
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => set('ooc_maturita', n)}
                        aria-pressed={f.ooc_maturita === n}
                        className={`aspect-square rounded-lg border font-display text-lg transition sm:text-xl ${
                          f.ooc_maturita === n ? 'border-oro-400 bg-oro-500 text-notte-950' : n <= f.ooc_maturita ? 'border-oro-500/30 bg-oro-500/10 text-oro-200' : 'border-white/10 text-notte-200 hover:border-white/30'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </Sezione>

              <Sezione icon={<UserRound className="h-5 w-5" />} title="Parte IC" sub="In character — il tuo personaggio">
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Nome *">
                    <input className="input" value={f.ic_nome} onChange={(e) => set('ic_nome', e.target.value)} required maxLength={60} />
                  </Field>
                  <Field label="Cognome *">
                    <input className="input" value={f.ic_cognome} onChange={(e) => set('ic_cognome', e.target.value)} required maxLength={60} />
                  </Field>
                  <Field label="Età *">
                    <input type="number" min={18} max={70} className="input" value={f.ic_eta} onChange={(e) => set('ic_eta', Number(e.target.value))} required />
                  </Field>
                </div>
                <Field label="Laurea / titolo di studio *">
                  <input className="input" value={f.ic_laurea} onChange={(e) => set('ic_laurea', e.target.value)} required maxLength={120} placeholder="Es. Laurea in Giurisprudenza, Diploma…" />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <span className="label">Stato — fedina penale *</span>
                    <SceltaSiNo value={f.ic_fedina === 'pulita'} onChange={(v) => set('ic_fedina', v ? 'pulita' : 'non_pulita')} si="Pulita" no="Non pulita" />
                  </div>
                  <div>
                    <span className="label">Porto d'armi *</span>
                    <SceltaSiNo value={f.ic_porto_armi} onChange={(v) => set('ic_porto_armi', v)} si="Sì" no="No" />
                  </div>
                </div>
                <Field label="Perché vuoi entrare nell'Arma dei Carabinieri? *">
                  <textarea className="input min-h-28" value={f.ic_perche} onChange={(e) => set('ic_perche', e.target.value)} required minLength={20} maxLength={3000} />
                </Field>
                <Field label="Descriviti (es. carattere) *">
                  <textarea className="input min-h-28" value={f.ic_descrizione} onChange={(e) => set('ic_descrizione', e.target.value)} required minLength={20} maxLength={3000} />
                </Field>
                <Field label="Perché dovremmo sceglierti? *">
                  <textarea className="input min-h-28" value={f.ic_perche_noi} onChange={(e) => set('ic_perche_noi', e.target.value)} required minLength={20} maxLength={3000} />
                </Field>
              </Sezione>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-notte-300">Inviando la candidatura dichiari che le informazioni sono veritiere (per la parte OOC).</p>
                <button className="btn-primary px-8 py-3 text-base" disabled={sending}>
                  <Send className="h-4 w-4" /> {sending ? 'Invio…' : 'Invia candidatura'}
                </button>
              </div>
            </form>
          )}
        </div>
        <aside className="space-y-4">
          <VerificaPratica />
          <div className="card p-6">
            <h3 className="text-lg uppercase">Requisiti</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-notte-100">
              {['Maturità e rispetto delle regole del server', 'Personaggio maggiorenne', 'Fedina penale pulita (preferibile)', 'Disponibilità per i turni di servizio', 'Account Discord attivo'].map((r) => (
                <li key={r} className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> {r}
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-6">
            <h3 className="text-lg uppercase">Le fasi</h3>
            <ol className="mt-4 space-y-3 text-sm">
              {(['in_attesa', 'in_valutazione', 'colloquio', 'accettata'] as StatoCandidatura[]).map((s, i) => (
                <li key={s} className="flex items-center gap-3">
                  <span className="grid h-7 w-7 place-items-center rounded-full border border-white/15 font-display text-white">{i + 1}</span>
                  <span className={`chip ${STATI_CANDIDATURA[s].cls}`}>{STATI_CANDIDATURA[s].label}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </>
  )
}
