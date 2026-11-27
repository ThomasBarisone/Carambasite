import { useState } from 'react'
import { Newspaper, Pin, Plus, Trash2 } from 'lucide-react'
import { AreaTitle, Empty, ErrorBox, Field, Loading, Modal, useUi } from '../../components/ui'
import { deleteComunicato, getBacheca, getProfiles, saveComunicato } from '../../lib/api'
import { useApp, useAsync, useAuth } from '../../lib/app'
import { dataOra } from '../../lib/format'

export default function Bacheca() {
  const { userId, level, perms } = useAuth()
  const { rankById } = useApp()
  const { toast, confirm } = useUi()
  const { data, loading, error, reload } = useAsync(getBacheca, [])
  const { data: people } = useAsync(getProfiles, [])
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ titolo: '', testo: '', in_evidenza: false })
  const canPost = level >= 2 || perms.contenuti

  const autore = (id: string | null) => {
    const p = people?.find((x) => x.id === id)
    return p ? `${rankById(p.rank_id)?.abbr ?? ''} ${p.nome} ${p.cognome}` : 'Comando'
  }
  const pubblica = async () => {
    if (!f.titolo.trim()) return toast('Inserisci un titolo', 'err')
    try {
      await saveComunicato({ ...f, pubblico: false, autore_id: userId, in_evidenza: perms.contenuti ? f.in_evidenza : false })
      setOpen(false)
      setF({ titolo: '', testo: '', in_evidenza: false })
      toast('Avviso pubblicato')
      void reload()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }
  const elimina = async (id: string) => {
    if (!(await confirm({ title: 'Eliminare l\'avviso?', message: 'L\'operazione non si può annullare.', danger: true, confirmLabel: 'Elimina' }))) return
    try {
      await deleteComunicato(id)
      void reload()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }

  return (
    <div>
      <AreaTitle
        title="Bacheca interna"
        subtitle="Avvisi e comunicazioni riservate al personale."
        icon={<Newspaper className="h-5 w-5" />}
        actions={
          canPost && (
            <button className="btn-primary" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> Nuovo avviso
            </button>
          )
        }
      />
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : !data?.length ? (
        <Empty icon={<Newspaper className="h-10 w-10" />} title="Nessun avviso" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((c) => (
            <article key={c.id} className={`card p-5 ${c.in_evidenza ? 'border-oro-500/40' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  {c.in_evidenza && (
                    <span className="chip mb-2 bg-oro-500/15 text-oro-300">
                      <Pin className="h-3 w-3" /> In evidenza
                    </span>
                  )}
                  <h2 className="text-xl uppercase leading-tight">{c.titolo}</h2>
                  <div className="mt-1 text-xs text-notte-300">
                    {autore(c.autore_id)} · {dataOra(c.created_at)}
                  </div>
                </div>
                {(perms.contenuti || c.autore_id === userId) && (
                  <button className="rounded-lg p-2 text-notte-300 hover:bg-arma-600/20 hover:text-arma-300" onClick={() => elimina(c.id)} aria-label="Elimina">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-200">{c.testo}</p>
            </article>
          ))}
        </div>
      )}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Nuovo avviso interno"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setOpen(false)}>
              Annulla
            </button>
            <button className="btn-gold" onClick={pubblica}>
              Pubblica
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Titolo">
            <input className="input" value={f.titolo} onChange={(e) => setF({ ...f, titolo: e.target.value })} maxLength={120} />
          </Field>
          <Field label="Testo">
            <textarea className="input min-h-36" value={f.testo} onChange={(e) => setF({ ...f, testo: e.target.value })} />
          </Field>
          {perms.contenuti && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={f.in_evidenza} onChange={(e) => setF({ ...f, in_evidenza: e.target.checked })} className="h-4 w-4 accent-[#c9a227]" /> Metti in evidenza
            </label>
          )}
        </div>
      </Modal>
    </div>
  )
}
