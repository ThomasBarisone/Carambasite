import { useMemo, useState } from 'react'
import { CalendarCheck, Clock, MessageCircle, Phone, Trash2 } from 'lucide-react'
import { AreaTitle, Empty, ErrorBox, Field, Loading, Modal, Tabs, useUi } from '../../components/ui'
import { deletePrenotazione, getPrenotazioni, getProfiles, updatePrenotazione } from '../../lib/api'
import { useApp, useAsync, useAuth } from '../../lib/app'
import { dataBreve, fraTempo } from '../../lib/format'
import type { Prenotazione, StatoPrenotazione } from '../../lib/types'

const STATI: Record<StatoPrenotazione, { label: string; cls: string }> = {
  nuova: { label: 'Nuova', cls: 'bg-oro-500/15 text-oro-300' },
  confermata: { label: 'Confermata', cls: 'bg-sky-500/15 text-sky-300' },
  completata: { label: 'Completata', cls: 'bg-emerald-500/15 text-emerald-300' },
  annullata: { label: 'Annullata', cls: 'bg-white/10 text-notte-200' },
}

export default function PrenotazioniAdmin() {
  const { level, userId } = useAuth()
  const { rankById } = useApp()
  const { toast, confirm } = useUi()
  const { data, loading, error, reload } = useAsync(getPrenotazioni, [])
  const { data: people } = useAsync(getProfiles, [])
  const [tab, setTab] = useState<'aperte' | 'chiuse'>('aperte')
  const [sel, setSel] = useState<Prenotazione | null>(null)
  const [note, setNote] = useState('')

  const list = useMemo(() => (data ?? []).filter((p) => (tab === 'aperte' ? ['nuova', 'confermata'].includes(p.stato) : ['completata', 'annullata'].includes(p.stato))), [data, tab])
  const nome = (id: string | null) => {
    const p = people?.find((x) => x.id === id)
    return p ? `${rankById(p.rank_id)?.abbr ?? ''} ${p.nome} ${p.cognome}` : null
  }
  const aggiorna = async (p: Prenotazione, patch: Partial<Prenotazione>, ok: string) => {
    try {
      const upd = await updatePrenotazione(p.id, patch)
      setSel(upd)
      toast(ok)
      void reload()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }

  return (
    <div>
      <AreaTitle title="Prenotazioni" subtitle="Appuntamenti richiesti dai cittadini: colloqui, denunce, attestati." icon={<CalendarCheck className="h-5 w-5" />} />
      <div className="mb-5">
        <Tabs value={tab} onChange={setTab} items={[{ id: 'aperte', label: 'Da gestire' }, { id: 'chiuse', label: 'Archivio' }]} />
      </div>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : !list.length ? (
        <Empty icon={<CalendarCheck className="h-10 w-10" />} title="Nessuna prenotazione" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setSel(p)
                setNote(p.note_interne)
              }}
              className="card card-hover p-5 text-left"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-xs text-oro-300">{p.codice}</div>
                  <div className="mt-1 font-semibold text-white">{p.tipo}</div>
                  {p.attestato && <div className="text-sm text-oro-200">{p.attestato}</div>}
                </div>
                <span className={`chip ${STATI[p.stato].cls}`}>{STATI[p.stato].label}</span>
              </div>
              <div className="mt-3 text-sm text-slate-200">{p.nome_ic}</div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-notte-200">
                {(p.data_preferita || p.ora_preferita) && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {dataBreve(p.data_preferita)} {p.ora_preferita}
                  </span>
                )}
                {nome(p.assegnata_a) && <span>Assegnata a {nome(p.assegnata_a)}</span>}
              </div>
              <div className="mt-3 text-xs text-notte-400">{fraTempo(p.created_at)}</div>
            </button>
          ))}
        </div>
      )}
      <Modal
        open={!!sel}
        onClose={() => setSel(null)}
        title={sel ? `Prenotazione ${sel.codice}` : ''}
        footer={
          sel && (
            <>
              {level >= 4 && (
                <button
                  className="btn-danger mr-auto"
                  onClick={async () => {
                    if (await confirm({ title: 'Eliminare la prenotazione?', message: 'L\'operazione è definitiva.', danger: true, confirmLabel: 'Elimina' })) {
                      await deletePrenotazione(sel.id).catch((e) => toast(String(e.message ?? e), 'err'))
                      setSel(null)
                      void reload()
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
              {sel.stato === 'nuova' && (
                <button className="btn-gold" onClick={() => aggiorna(sel, { stato: 'confermata', assegnata_a: sel.assegnata_a ?? userId, note_interne: note }, 'Appuntamento confermato')}>
                  Conferma
                </button>
              )}
              {['nuova', 'confermata'].includes(sel.stato) && (
                <>
                  <button className="btn-ghost" onClick={() => aggiorna(sel, { stato: 'annullata', note_interne: note }, 'Prenotazione annullata')}>
                    Annulla
                  </button>
                  <button className="btn btn-sm bg-emerald-600 text-white hover:bg-emerald-500" onClick={() => aggiorna(sel, { stato: 'completata', note_interne: note }, 'Prenotazione completata')}>
                    Completata
                  </button>
                </>
              )}
            </>
          )
        }
      >
        {sel && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-semibold text-white">{sel.tipo}</span>
              <span className={`chip ${STATI[sel.stato].cls}`}>{STATI[sel.stato].label}</span>
            </div>
            {sel.attestato && (
              <div className="rounded-xl border border-oro-500/30 bg-oro-500/10 px-3 py-2 text-oro-100">
                Attestato richiesto: <b>{sel.attestato}</b>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 p-3">
                <div className="label">Cittadino</div>
                <div className="text-white">{sel.nome_ic}</div>
                {sel.discord && (
                  <div className="mt-1 flex items-center gap-1.5 text-notte-100">
                    <MessageCircle className="h-3.5 w-3.5" /> {sel.discord}
                  </div>
                )}
                {sel.telefono && (
                  <div className="flex items-center gap-1.5 text-notte-100">
                    <Phone className="h-3.5 w-3.5" /> {sel.telefono}
                  </div>
                )}
              </div>
              <div className="rounded-xl border border-white/10 p-3">
                <div className="label">Quando</div>
                <div className="text-white">
                  {sel.data_preferita ? dataBreve(sel.data_preferita) : 'Data da concordare'} {sel.ora_preferita}
                </div>
                <div className="mt-1 text-xs text-notte-300">Richiesta {fraTempo(sel.created_at)}</div>
                {nome(sel.assegnata_a) && <div className="mt-1 text-xs text-oro-200">Gestita da {nome(sel.assegnata_a)}</div>}
              </div>
            </div>
            {sel.messaggio && (
              <div className="rounded-xl bg-white/[0.03] p-3">
                <div className="label">Messaggio</div>
                <p className="whitespace-pre-line text-slate-200">{sel.messaggio}</p>
              </div>
            )}
            <Field label="Note interne">
              <textarea className="input min-h-20" value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
            {sel.assegnata_a !== userId && (
              <button className="btn-ghost btn-sm" onClick={() => aggiorna(sel, { assegnata_a: userId, note_interne: note }, 'Prenotazione presa in carico')}>
                Prendi in carico
              </button>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
