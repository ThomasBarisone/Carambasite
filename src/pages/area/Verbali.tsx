import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ClipboardCopy, Eye, Pencil, Plus, ScrollText, Search, Trash2 } from 'lucide-react'
import { AreaTitle, Empty, ErrorBox, Field, Loading, Modal, useUi } from '../../components/ui'
import { deleteVerbale, getListino, getProfiles, getVerbali, saveVerbale } from '../../lib/api'
import { useApp, useAsync, useAuth } from '../../lib/app'
import { dataBreve, euro } from '../../lib/format'
import type { ReatoVerbale, Verbale } from '../../lib/types'
import { ReatiPicker, Riepilogo, toReato, totali } from './reati'

type Form = Omit<Verbale, 'id' | 'numero' | 'created_at' | 'autore_id'> & { id?: string }
const vuoto = (): Form => ({
  data: new Date().toISOString().slice(0, 10), luogo: '', soggetto_nome: '', soggetto_cognome: '', soggetto_nascita: '', colleghi: '',
  reati: [], multa_totale: 0, mesi_totali: 0, punti_totali: 0, sequestri: '', descrizione: '',
})

function testoVerbale(v: Verbale, autore: string) {
  return [
    `VERBALE ${v.numero} — Arma dei Carabinieri, Roma Sovrana RP`,
    `Data: ${dataBreve(v.data)} · Luogo: ${v.luogo || '—'}`,
    `Soggetto: ${v.soggetto_nome} ${v.soggetto_cognome}${v.soggetto_nascita ? ` (nato il ${v.soggetto_nascita})` : ''}`,
    `Redatto da: ${autore}${v.colleghi ? ` · Con: ${v.colleghi}` : ''}`,
    'Reati contestati:',
    ...v.reati.map((r) => `  • ${r.articolo} ${r.rubrica}${r.qty > 1 ? ` (x${r.qty})` : ''}`),
    `Totale: ${euro(v.multa_totale)} · ${v.mesi_totali} mesi${v.punti_totali ? ` · -${v.punti_totali} punti` : ''}`,
    v.sequestri ? `Sequestri: ${v.sequestri}` : '',
    v.descrizione ? `Fatti: ${v.descrizione}` : '',
  ]
    .filter(Boolean)
    .join('\n')
}

export default function Verbali() {
  const { userId, level } = useAuth()
  const { rankById } = useApp()
  const { toast, confirm } = useUi()
  const loc = useLocation()
  const nav = useNavigate()
  const { data, loading, error, reload } = useAsync(getVerbali, [])
  const { data: listino } = useAsync(getListino, [])
  const { data: people } = useAsync(getProfiles, [])
  const [q, setQ] = useState('')
  const [form, setForm] = useState<Form | null>(null)
  const [view, setView] = useState<Verbale | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const st = loc.state as { reati?: ReatoVerbale[] } | null
    if (st?.reati?.length) {
      setForm({ ...vuoto(), reati: st.reati })
      nav(loc.pathname, { replace: true, state: null })
    }
  }, [loc.state, loc.pathname, nav])

  const autore = (id: string | null) => {
    const p = people?.find((x) => x.id === id)
    return p ? `${rankById(p.rank_id)?.abbr ?? ''} ${p.nome} ${p.cognome}` : '—'
  }
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (data ?? []).filter((v) => !s || `${v.numero} ${v.soggetto_nome} ${v.soggetto_cognome} ${v.luogo} ${v.reati.map((r) => r.rubrica).join(' ')}`.toLowerCase().includes(s))
  }, [data, q])

  const save = async () => {
    if (!form) return
    if (!form.soggetto_nome.trim() || !form.soggetto_cognome.trim()) return toast('Inserisci nome e cognome del soggetto', 'err')
    const t = totali(form.reati)
    setSaving(true)
    try {
      await saveVerbale({ ...form, multa_totale: t.multa, mesi_totali: t.mesi, punti_totali: t.punti, ...(form.id ? {} : { autore_id: userId }) })
      toast(form.id ? 'Verbale aggiornato' : 'Verbale registrato')
      setForm(null)
      void reload()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    } finally {
      setSaving(false)
    }
  }
  const elimina = async (v: Verbale) => {
    if (!(await confirm({ title: `Eliminare il verbale ${v.numero}?`, message: 'L\'operazione è definitiva.', danger: true, confirmLabel: 'Elimina' }))) return
    try {
      await deleteVerbale(v.id)
      setView(null)
      void reload()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }

  return (
    <div>
      <AreaTitle
        title="Verbali"
        subtitle="Archivio degli arresti e delle contestazioni. Ogni arresto va registrato entro fine turno."
        icon={<ScrollText className="h-5 w-5" />}
        actions={
          <button className="btn-primary" onClick={() => setForm(vuoto())}>
            <Plus className="h-4 w-4" /> Nuovo verbale
          </button>
        }
      />
      <div className="relative mb-4 max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-notte-300" />
        <input className="input pl-10" placeholder="Cerca per numero, soggetto, reato…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : !list.length ? (
        <Empty icon={<ScrollText className="h-10 w-10" />} title="Nessun verbale">
          Registra il primo verbale oppure crealo direttamente dal calcolatore sanzioni.
        </Empty>
      ) : (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Numero</th>
                <th>Data</th>
                <th>Soggetto</th>
                <th className="hidden md:table-cell">Reati</th>
                <th className="text-right">Totale</th>
                <th className="hidden lg:table-cell">Redatto da</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((v) => (
                <tr key={v.id} className="cursor-pointer" onClick={() => setView(v)}>
                  <td className="font-mono text-xs text-oro-300">{v.numero}</td>
                  <td>{dataBreve(v.data)}</td>
                  <td className="font-semibold text-white">
                    {v.soggetto_nome} {v.soggetto_cognome}
                  </td>
                  <td className="hidden max-w-xs truncate text-notte-100 md:table-cell">{v.reati.map((r) => r.rubrica).join(', ')}</td>
                  <td className="text-right">
                    <div className="font-semibold text-white">{euro(v.multa_totale)}</div>
                    <div className="text-xs text-notte-300">{v.mesi_totali} mesi</div>
                  </td>
                  <td className="hidden text-notte-100 lg:table-cell">{autore(v.autore_id)}</td>
                  <td>
                    <Eye className="h-4 w-4 text-notte-300" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={!!view}
        onClose={() => setView(null)}
        title={view ? `Verbale ${view.numero}` : ''}
        wide
        footer={
          view && (
            <>
              {level >= 4 && (
                <button className="btn-danger mr-auto" onClick={() => elimina(view)}>
                  <Trash2 className="h-4 w-4" /> Elimina
                </button>
              )}
              <button
                className="btn-ghost"
                onClick={() => {
                  void navigator.clipboard?.writeText(testoVerbale(view, autore(view.autore_id)))
                  toast('Testo del verbale copiato')
                }}
              >
                <ClipboardCopy className="h-4 w-4" /> Copia testo
              </button>
              {(view.autore_id === userId || level >= 3) && (
                <button
                  className="btn-gold"
                  onClick={() => {
                    const { numero: _n, created_at: _c, autore_id: _a, ...rest } = view
                    setForm(rest)
                    setView(null)
                  }}
                >
                  <Pencil className="h-4 w-4" /> Modifica
                </button>
              )}
            </>
          )
        }
      >
        {view && (
          <div className="space-y-5 text-sm">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <div className="label">Soggetto</div>
                <div className="text-base font-semibold text-white">
                  {view.soggetto_nome} {view.soggetto_cognome}
                </div>
                {view.soggetto_nascita && <div className="text-notte-200">Nato il {view.soggetto_nascita}</div>}
              </div>
              <div>
                <div className="label">Data e luogo</div>
                <div className="text-white">{dataBreve(view.data)}</div>
                <div className="text-notte-200">{view.luogo || '—'}</div>
              </div>
              <div>
                <div className="label">Redatto da</div>
                <div className="text-white">{autore(view.autore_id)}</div>
                {view.colleghi && <div className="text-notte-200">Con: {view.colleghi}</div>}
              </div>
            </div>
            <div>
              <div className="label">Reati contestati</div>
              <ul className="divide-y divide-white/5 rounded-xl border border-white/10">
                {view.reati.map((r, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 px-3 py-2">
                    <span>
                      <span className="text-xs text-oro-300">{r.articolo}</span> <span className="text-white">{r.rubrica}</span>
                      {r.qty > 1 && <span className="text-notte-300"> ×{r.qty}</span>}
                    </span>
                    <span className="text-xs text-notte-200">
                      {euro(r.importo * r.qty)}
                      {r.mesi ? ` · ${r.mesi * r.qty} mesi` : ''}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="chip bg-oro-500/15 py-1 text-oro-200">Multa {euro(view.multa_totale)}</span>
                <span className="chip bg-arma-600/20 py-1 text-arma-200">{view.mesi_totali} mesi</span>
                {view.punti_totali > 0 && <span className="chip bg-white/10 py-1 text-slate-200">-{view.punti_totali} punti</span>}
              </div>
            </div>
            {view.sequestri && (
              <div>
                <div className="label">Sequestri</div>
                <p className="text-slate-200">{view.sequestri}</p>
              </div>
            )}
            {view.descrizione && (
              <div>
                <div className="label">Descrizione dei fatti</div>
                <p className="whitespace-pre-line text-slate-200">{view.descrizione}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.id ? 'Modifica verbale' : 'Nuovo verbale'}
        wide
        footer={
          <>
            <button className="btn-ghost" onClick={() => setForm(null)}>
              Annulla
            </button>
            <button className="btn-gold" onClick={save} disabled={saving}>
              {saving ? 'Salvataggio…' : 'Registra verbale'}
            </button>
          </>
        }
      >
        {form && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Nome soggetto *">
                <input className="input" value={form.soggetto_nome} onChange={(e) => setForm({ ...form, soggetto_nome: e.target.value })} />
              </Field>
              <Field label="Cognome soggetto *">
                <input className="input" value={form.soggetto_cognome} onChange={(e) => setForm({ ...form, soggetto_cognome: e.target.value })} />
              </Field>
              <Field label="Data di nascita">
                <input className="input" value={form.soggetto_nascita} onChange={(e) => setForm({ ...form, soggetto_nascita: e.target.value })} placeholder="gg/mm/aaaa" />
              </Field>
              <Field label="Data">
                <input type="date" className="input" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} />
              </Field>
              <Field label="Luogo">
                <input className="input" value={form.luogo} onChange={(e) => setForm({ ...form, luogo: e.target.value })} />
              </Field>
              <Field label="Colleghi presenti">
                <input className="input" value={form.colleghi} onChange={(e) => setForm({ ...form, colleghi: e.target.value })} />
              </Field>
            </div>
            <div className="grid gap-5 lg:grid-cols-2">
              <div>
                <span className="label">Aggiungi reati</span>
                <ReatiPicker
                  listino={listino ?? []}
                  selected={form.reati.map((r) => r.id)}
                  onAdd={(i) => {
                    const idx = form.reati.findIndex((r) => r.id === i.id)
                    setForm({ ...form, reati: idx >= 0 ? form.reati.map((r, k) => (k === idx ? { ...r, qty: r.qty + 1 } : r)) : [...form.reati, toReato(i)] })
                  }}
                />
              </div>
              <div>
                <span className="label">Reati contestati</span>
                <Riepilogo reati={form.reati} setReati={(r) => setForm({ ...form, reati: r })} listino={listino ?? []} />
              </div>
            </div>
            <Field label="Sequestri">
              <input className="input" value={form.sequestri} onChange={(e) => setForm({ ...form, sequestri: e.target.value })} placeholder="Veicoli, armi, sostanze…" />
            </Field>
            <Field label="Descrizione dei fatti">
              <textarea className="input min-h-28" value={form.descrizione} onChange={(e) => setForm({ ...form, descrizione: e.target.value })} />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  )
}
