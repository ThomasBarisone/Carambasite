import { useState } from 'react'
import { Globe, Lock, Megaphone, Pencil, Pin, Plus, Trash2 } from 'lucide-react'
import { AreaTitle, Empty, ErrorBox, Field, Loading, Modal, useUi } from '../../components/ui'
import { deleteComunicato, getComunicati, saveComunicato } from '../../lib/api'
import { useAsync, useAuth } from '../../lib/app'
import { dataOra } from '../../lib/format'
import type { Comunicato } from '../../lib/types'

export default function ComunicatiAdmin() {
  const { userId } = useAuth()
  const { data, loading, error, reload } = useAsync(() => getComunicati(false), [])
  const { toast, confirm } = useUi()
  const [f, setF] = useState<Partial<Comunicato> | null>(null)

  const save = async () => {
    if (!f?.titolo?.trim()) return toast('Inserisci un titolo', 'err')
    try {
      await saveComunicato(f.id ? f : { ...f, autore_id: userId })
      toast('Comunicato salvato')
      setF(null)
      void reload()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }

  return (
    <div>
      <AreaTitle
        title="Comunicati"
        subtitle="I comunicati pubblici appaiono nella home del sito; quelli interni nella bacheca dell'area riservata."
        icon={<Megaphone className="h-5 w-5" />}
        actions={
          <button className="btn-primary" onClick={() => setF({ titolo: '', testo: '', pubblico: true, in_evidenza: false })}>
            <Plus className="h-4 w-4" /> Nuovo comunicato
          </button>
        }
      />
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : !data?.length ? (
        <Empty icon={<Megaphone className="h-10 w-10" />} title="Nessun comunicato" />
      ) : (
        <div className="space-y-3">
          {data.map((c) => (
            <div key={c.id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {c.pubblico ? (
                    <span className="chip bg-emerald-500/15 text-emerald-300">
                      <Globe className="h-3 w-3" /> Pubblico
                    </span>
                  ) : (
                    <span className="chip bg-white/10 text-notte-100">
                      <Lock className="h-3 w-3" /> Interno
                    </span>
                  )}
                  {c.in_evidenza && (
                    <span className="chip bg-oro-500/15 text-oro-300">
                      <Pin className="h-3 w-3" /> In evidenza
                    </span>
                  )}
                  <span className="text-xs text-notte-300">{dataOra(c.created_at)}</span>
                </div>
                <h3 className="mt-2 text-lg uppercase">{c.titolo}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-notte-100">{c.testo}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button className="btn-ghost btn-sm" onClick={() => setF(c)}>
                  <Pencil className="h-3.5 w-3.5" /> Modifica
                </button>
                <button
                  className="btn-danger btn-sm"
                  onClick={async () => {
                    if (await confirm({ title: 'Eliminare il comunicato?', message: c.titolo, danger: true, confirmLabel: 'Elimina' })) {
                      await deleteComunicato(c.id).catch((e) => toast(String(e.message ?? e), 'err'))
                      void reload()
                    }
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Modal
        open={!!f}
        onClose={() => setF(null)}
        title={f?.id ? 'Modifica comunicato' : 'Nuovo comunicato'}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setF(null)}>
              Annulla
            </button>
            <button className="btn-gold" onClick={save}>
              Salva
            </button>
          </>
        }
      >
        {f && (
          <div className="space-y-4">
            <Field label="Titolo">
              <input className="input" value={f.titolo ?? ''} onChange={(e) => setF({ ...f, titolo: e.target.value })} />
            </Field>
            <Field label="Testo">
              <textarea className="input min-h-36" value={f.testo ?? ''} onChange={(e) => setF({ ...f, testo: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  onClick={() => setF({ ...f, pubblico: v })}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold ${f.pubblico === v ? 'border-arma-500 bg-arma-600/20 text-white' : 'border-white/10 text-notte-100'}`}
                >
                  {v ? <Globe className="h-4 w-4" /> : <Lock className="h-4 w-4" />} {v ? 'Pubblico (home)' : 'Interno (bacheca)'}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-[#c9a227]" checked={!!f.in_evidenza} onChange={(e) => setF({ ...f, in_evidenza: e.target.checked })} /> Metti in evidenza
            </label>
          </div>
        )}
      </Modal>
    </div>
  )
}
