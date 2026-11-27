import { useRef, useState } from 'react'
import { Download, FileText, FolderOpen, Globe, Lock, Trash2, Upload } from 'lucide-react'
import { AreaTitle, Empty, ErrorBox, Field, Loading, Modal, Tabs, useUi } from '../../components/ui'
import { deleteDocument, documentUrl, getDocuments, uploadDocument } from '../../lib/api'
import { useAsync, useAuth } from '../../lib/app'
import { bytes, dataBreve } from '../../lib/format'
import { CATEGORIE_DOCUMENTI } from '../../data/seed'
import type { Documento } from '../../lib/types'

export default function Documenti() {
  const { perms, userId } = useAuth()
  const { toast, confirm } = useUi()
  const { data, loading, error, reload } = useAsync(getDocuments, [])
  const [cat, setCat] = useState<string>('tutti')
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [meta, setMeta] = useState({ titolo: '', descrizione: '', categoria: 'codice-penale', pubblico: false })
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const docs = (data ?? []).filter((d) => cat === 'tutti' || d.categoria === cat)
  const nomeCat = (id: string) => CATEGORIE_DOCUMENTI.find((c) => c.id === id)?.nome ?? id

  const apri = async (d: Documento) => {
    try {
      const url = await documentUrl(d)
      if (!url) throw new Error('File non disponibile')
      window.open(url, '_blank', 'noopener')
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }
  const carica = async () => {
    if (!file) return toast('Seleziona un file', 'err')
    if (!meta.titolo.trim()) return toast('Inserisci un titolo', 'err')
    setBusy(true)
    try {
      await uploadDocument(file, { ...meta, uploaded_by: userId! })
      toast('Documento caricato')
      setOpen(false)
      setFile(null)
      setMeta({ titolo: '', descrizione: '', categoria: meta.categoria, pubblico: false })
      void reload()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    } finally {
      setBusy(false)
    }
  }
  const elimina = async (d: Documento) => {
    if (!(await confirm({ title: 'Eliminare il documento?', message: `"${d.titolo}" verrà rimosso definitivamente.`, danger: true, confirmLabel: 'Elimina' }))) return
    try {
      await deleteDocument(d)
      void reload()
      toast('Documento eliminato')
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }

  return (
    <div>
      <AreaTitle
        title="Documenti"
        subtitle="Codice penale, direttive, regolamenti e materiale formativo in PDF."
        icon={<FolderOpen className="h-5 w-5" />}
        actions={
          perms.documenti && (
            <button className="btn-primary" onClick={() => setOpen(true)}>
              <Upload className="h-4 w-4" /> Carica documento
            </button>
          )
        }
      />
      <div className="mb-5">
        <Tabs value={cat} onChange={setCat} items={[{ id: 'tutti', label: 'Tutti' }, ...CATEGORIE_DOCUMENTI.map((c) => ({ id: c.id, label: c.nome }))]} />
      </div>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : !docs.length ? (
        <Empty icon={<FileText className="h-10 w-10" />} title="Nessun documento">
          {perms.documenti ? 'Carica il primo documento con il pulsante in alto.' : 'Il Comando non ha ancora caricato documenti in questa categoria.'}
        </Empty>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {docs.map((d) => (
            <div key={d.id} className="card card-hover flex flex-col p-4">
              <div className="flex items-start gap-3">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-arma-600/20 text-arma-300">
                  <FileText className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-white">{d.titolo}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-notte-300">
                    <span className="chip bg-white/10 text-notte-100">{nomeCat(d.categoria)}</span>
                    {d.pubblico ? (
                      <span className="flex items-center gap-1 text-emerald-300">
                        <Globe className="h-3 w-3" /> Pubblico
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Lock className="h-3 w-3" /> Riservato
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {d.descrizione && <p className="mt-3 text-sm text-notte-100">{d.descrizione}</p>}
              <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
                <span className="text-xs text-notte-300">
                  {dataBreve(d.created_at)} · {bytes(d.size)}
                </span>
                <div className="flex gap-1">
                  {perms.documenti && (
                    <button className="rounded-lg p-2 text-notte-300 hover:bg-arma-600/20 hover:text-arma-300" onClick={() => elimina(d)} aria-label="Elimina">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                  <button className="btn-ghost btn-sm" onClick={() => apri(d)}>
                    <Download className="h-3.5 w-3.5" /> Apri
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Carica documento"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setOpen(false)}>
              Annulla
            </button>
            <button className="btn-gold" onClick={carica} disabled={busy}>
              <Upload className="h-4 w-4" /> {busy ? 'Caricamento…' : 'Carica'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-white/15 px-4 py-8 text-center hover:border-oro-400/60">
            <Upload className="h-8 w-8 text-notte-300" />
            <span className="text-sm text-white">{file ? file.name : 'Scegli un file (PDF, immagine, documento)'}</span>
            {file && <span className="text-xs text-notte-300">{bytes(file.size)}</span>}
          </button>
          <input
            ref={fileRef}
            type="file"
            hidden
            accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.txt"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null
              setFile(f)
              if (f && !meta.titolo) setMeta((m) => ({ ...m, titolo: f.name.replace(/\.[^.]+$/, '') }))
            }}
          />
          <Field label="Titolo">
            <input className="input" value={meta.titolo} onChange={(e) => setMeta({ ...meta, titolo: e.target.value })} />
          </Field>
          <Field label="Categoria">
            <select className="input" value={meta.categoria} onChange={(e) => setMeta({ ...meta, categoria: e.target.value })}>
              {CATEGORIE_DOCUMENTI.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Descrizione (facoltativa)">
            <textarea className="input min-h-20" value={meta.descrizione} onChange={(e) => setMeta({ ...meta, descrizione: e.target.value })} />
          </Field>
          <label className="flex items-start gap-3 rounded-xl border border-white/10 p-3 text-sm">
            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#c9a227]" checked={meta.pubblico} onChange={(e) => setMeta({ ...meta, pubblico: e.target.checked })} />
            <span>
              <b className="text-white">Visibile anche sul sito pubblico</b>
              <span className="block text-xs text-notte-300">Es. il PDF del materiale formativo per gli aspiranti. Se non spunti, lo vedono solo i militari.</span>
            </span>
          </label>
        </div>
      </Modal>
    </div>
  )
}
