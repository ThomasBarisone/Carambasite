import { useRef, useState } from 'react'
import { Camera, Pencil, Plus, Trash2, UserSearch } from 'lucide-react'
import { AreaTitle, Empty, ErrorBox, Field, Loading, Modal, useUi } from '../../components/ui'
import { deleteRicercato, getRicercati, saveRicercato, uploadImage } from '../../lib/api'
import { useAsync } from '../../lib/app'
import type { Ricercato } from '../../lib/types'
import { CartaRicercato } from '../public/Ricercati'

const vuoto: Partial<Ricercato> = { nome: '', cognome: '', alias: '', foto_url: '', reati: '', pericolosita: 'media', taglia: null, stato: 'ricercato', note: '' }

export default function RicercatiAdmin() {
  const { data, loading, error, reload } = useAsync(getRicercati, [])
  const { toast, confirm } = useUi()
  const [f, setF] = useState<Partial<Ricercato> | null>(null)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const save = async () => {
    if (!f?.nome?.trim()) return toast('Inserisci il nome', 'err')
    setBusy(true)
    try {
      await saveRicercato(f)
      toast('Scheda salvata')
      setF(null)
      void reload()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <AreaTitle
        title="Ricercati"
        subtitle="Gestione della lista pubblica dei ricercati (dagli Ispettori in su)."
        icon={<UserSearch className="h-5 w-5" />}
        actions={
          <button className="btn-primary" onClick={() => setF({ ...vuoto })}>
            <Plus className="h-4 w-4" /> Nuovo ricercato
          </button>
        }
      />
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : !data?.length ? (
        <Empty icon={<UserSearch className="h-10 w-10" />} title="Nessun ricercato" />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {data.map((r) => (
            <div key={r.id} className="relative">
              <CartaRicercato r={r} />
              <div className="absolute right-3 top-3 flex gap-1">
                {r.stato === 'ricercato' && (
                  <button className="btn btn-sm bg-emerald-600 text-white hover:bg-emerald-500" onClick={async () => { await saveRicercato({ id: r.id, stato: 'catturato' }).catch((e) => toast(String(e.message ?? e), 'err')); void reload() }}>
                    Catturato
                  </button>
                )}
                <button className="rounded-lg bg-black/40 p-2 text-white hover:bg-black/60" onClick={() => setF(r)} aria-label="Modifica">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  className="rounded-lg bg-black/40 p-2 text-arma-300 hover:bg-arma-600/50 hover:text-white"
                  onClick={async () => {
                    if (await confirm({ title: 'Eliminare la scheda?', message: `${r.nome} ${r.cognome} verrà rimosso dalla lista.`, danger: true, confirmLabel: 'Elimina' })) {
                      await deleteRicercato(r.id).catch((e) => toast(String(e.message ?? e), 'err'))
                      void reload()
                    }
                  }}
                  aria-label="Elimina"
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
        title={f?.id ? 'Modifica ricercato' : 'Nuovo ricercato'}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setF(null)}>
              Annulla
            </button>
            <button className="btn-gold" onClick={save} disabled={busy}>
              Salva
            </button>
          </>
        }
      >
        {f && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="grid h-24 w-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/10 bg-notte-950">
                {f.foto_url ? <img src={f.foto_url} alt="" className="h-full w-full object-cover" /> : <UserSearch className="h-8 w-8 text-notte-400" />}
              </div>
              <button className="btn-ghost btn-sm" onClick={() => fileRef.current?.click()}>
                <Camera className="h-3.5 w-3.5" /> Carica foto
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  try {
                    const url = await uploadImage(file, 'ricercati')
                    setF((x) => ({ ...x, foto_url: url }))
                  } catch (err) {
                    toast(err instanceof Error ? err.message : String(err), 'err')
                  }
                }}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Nome *">
                <input className="input" value={f.nome ?? ''} onChange={(e) => setF({ ...f, nome: e.target.value })} />
              </Field>
              <Field label="Cognome">
                <input className="input" value={f.cognome ?? ''} onChange={(e) => setF({ ...f, cognome: e.target.value })} />
              </Field>
              <Field label="Alias">
                <input className="input" value={f.alias ?? ''} onChange={(e) => setF({ ...f, alias: e.target.value })} />
              </Field>
              <Field label="Pericolosità">
                <select className="input" value={f.pericolosita} onChange={(e) => setF({ ...f, pericolosita: e.target.value as Ricercato['pericolosita'] })}>
                  <option value="bassa">Bassa</option>
                  <option value="media">Media</option>
                  <option value="alta">Alta</option>
                  <option value="estrema">Estrema</option>
                </select>
              </Field>
              <Field label="Taglia (€)">
                <input type="number" min={0} className="input" value={f.taglia ?? ''} onChange={(e) => setF({ ...f, taglia: e.target.value ? Number(e.target.value) : null })} />
              </Field>
              <Field label="Stato">
                <select className="input" value={f.stato} onChange={(e) => setF({ ...f, stato: e.target.value as Ricercato['stato'] })}>
                  <option value="ricercato">Ricercato</option>
                  <option value="catturato">Catturato</option>
                </select>
              </Field>
            </div>
            <Field label="Reati">
              <input className="input" value={f.reati ?? ''} onChange={(e) => setF({ ...f, reati: e.target.value })} placeholder="Es. Rapina (art. 628 c.p.)" />
            </Field>
            <Field label="Note pubbliche">
              <textarea className="input min-h-20" value={f.note ?? ''} onChange={(e) => setF({ ...f, note: e.target.value })} />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  )
}
