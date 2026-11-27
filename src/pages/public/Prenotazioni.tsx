import { useState } from 'react'
import { CalendarCheck, CheckCircle2, ClipboardList, FileWarning, Handshake, Landmark, Send } from 'lucide-react'
import { PageHero } from '../../components/Brand'
import { Field, useUi } from '../../components/ui'
import { submitBooking } from '../../lib/api'
import { useAsync } from '../../lib/app'
import { getListino } from '../../lib/api'
import { euro } from '../../lib/format'
import { TIPI_PRENOTAZIONE } from '../../data/seed'
import type { PrenotazioneInput } from '../../lib/types'

const ICONE: Record<string, React.ReactNode> = {
  'Colloquio di arruolamento': <Handshake className="h-5 w-5" />,
  'Denuncia / Querela': <FileWarning className="h-5 w-5" />,
  'Rilascio o rinnovo attestato': <ClipboardList className="h-5 w-5" />,
  'Ritiro veicolo sequestrato': <Landmark className="h-5 w-5" />,
  Altro: <CalendarCheck className="h-5 w-5" />,
}

const vuoto: PrenotazioneInput = { tipo: TIPI_PRENOTAZIONE[0], attestato: '', nome_ic: '', discord: '', telefono: '', data_preferita: '', ora_preferita: '', messaggio: '' }

export default function Prenotazioni() {
  const [f, setF] = useState<PrenotazioneInput>(vuoto)
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<string | null>(null)
  const { toast } = useUi()
  const { data: listino } = useAsync(getListino, [])
  const attestati = (listino ?? []).filter((l) => l.listino === 'attestati')
  const set = <K extends keyof PrenotazioneInput>(k: K, v: PrenotazioneInput[K]) => setF((x) => ({ ...x, [k]: v }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      const codice = await submitBooking(f)
      setDone(codice)
      setF(vuoto)
    } catch (err) {
      toast(err instanceof Error ? err.message : String(err), 'err')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <PageHero eyebrow="Servizi al cittadino" title="Prenotazioni" subtitle="Prenota un appuntamento in caserma: colloqui di arruolamento, denunce e querele, rilascio degli attestati al Comando. Un militare ti ricontatterà per confermare." />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        <div className="card p-6 sm:p-8">
          {done ? (
            <div className="flex flex-col items-center py-10 text-center">
              <CheckCircle2 className="h-16 w-16 text-emerald-400" />
              <h2 className="mt-4 text-2xl uppercase">Prenotazione inviata</h2>
              <p className="mt-2 max-w-md text-notte-100">La tua richiesta è arrivata al Comando. Conserva il codice: ti servirà quando verrai ricontattato.</p>
              <div className="mt-6 rounded-2xl border border-oro-500/40 bg-oro-500/10 px-8 py-4 font-display text-3xl tracking-[0.2em] text-oro-200">{done}</div>
              <button className="btn-ghost mt-8" onClick={() => setDone(null)}>
                Nuova prenotazione
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-6">
              <div>
                <span className="label">Motivo dell'appuntamento</span>
                <div className="grid gap-2 sm:grid-cols-2">
                  {TIPI_PRENOTAZIONE.map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => set('tipo', t)}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                        f.tipo === t ? 'border-arma-500 bg-arma-600/20 text-white' : 'border-white/10 bg-white/[0.02] text-notte-100 hover:border-white/25'
                      }`}
                    >
                      <span className={f.tipo === t ? 'text-arma-300' : 'text-notte-300'}>{ICONE[t] ?? <CalendarCheck className="h-5 w-5" />}</span>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              {f.tipo === 'Rilascio o rinnovo attestato' && (
                <Field label="Attestato richiesto">
                  <select className="input" value={f.attestato} onChange={(e) => set('attestato', e.target.value)} required>
                    <option value="">Seleziona…</option>
                    {attestati.map((a) => (
                      <option key={a.id} value={a.rubrica}>
                        {a.rubrica} — {euro(a.importo)}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nome e cognome (IC) *">
                  <input className="input" value={f.nome_ic} onChange={(e) => set('nome_ic', e.target.value)} required maxLength={80} placeholder="Es. Mario Rossi" />
                </Field>
                <Field label="Discord" hint="Almeno uno tra Discord e telefono">
                  <input className="input" value={f.discord} onChange={(e) => set('discord', e.target.value)} maxLength={60} placeholder="nomeutente" />
                </Field>
                <Field label="Telefono (IC)">
                  <input className="input" value={f.telefono} onChange={(e) => set('telefono', e.target.value)} maxLength={30} placeholder="Numero in gioco" />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Giorno preferito">
                    <input type="date" className="input" value={f.data_preferita} onChange={(e) => set('data_preferita', e.target.value)} />
                  </Field>
                  <Field label="Ora">
                    <input type="time" className="input" value={f.ora_preferita} onChange={(e) => set('ora_preferita', e.target.value)} />
                  </Field>
                </div>
              </div>
              <Field label="Messaggio">
                <textarea className="input min-h-28" value={f.messaggio} onChange={(e) => set('messaggio', e.target.value)} maxLength={2000} placeholder="Descrivi brevemente il motivo della richiesta" />
              </Field>
              <button className="btn-primary w-full py-3 text-base sm:w-auto" disabled={sending}>
                <Send className="h-4 w-4" /> {sending ? 'Invio in corso…' : 'Invia prenotazione'}
              </button>
            </form>
          )}
        </div>
        <aside className="space-y-4">
          <div className="card p-6">
            <h3 className="text-lg uppercase">Come funziona</h3>
            <ol className="mt-4 space-y-4 text-sm text-notte-100">
              {['Scegli il motivo e compila i tuoi dati IC.', 'Ricevi un codice di prenotazione.', 'Un militare ti contatta su Discord o al telefono per confermare data e ora.', 'Presentati in caserma con un documento d\'identità.'].map((t, i) => (
                <li key={i} className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-arma-600 font-display text-white">{i + 1}</span>
                  <span className="pt-0.5">{t}</span>
                </li>
              ))}
            </ol>
          </div>
          {attestati.length > 0 && (
            <div className="card p-6">
              <h3 className="text-lg uppercase">Attestati al Comando</h3>
              <ul className="mt-4 space-y-2">
                {attestati.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.03] px-3 py-2 text-sm">
                    <span className="text-slate-200">{a.rubrica}</span>
                    <span className="font-display text-oro-300">{euro(a.importo)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  )
}
