import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Pencil, Plus, Settings2, Trash2 } from 'lucide-react'
import { Icon, ICON_NAMES } from '../../components/Icon'
import { AreaTitle, ErrorBox, Field, Loading, Modal, Tabs, useUi } from '../../components/ui'
import { createSection, deleteSection, getAllSections, updateSection } from '../../lib/api'
import { useAsync } from '../../lib/app'
import { slugify } from '../../lib/format'
import { LIVELLI, type AreaSezione, type Section } from '../../lib/types'

type Form = Pick<Section, 'titolo' | 'slug' | 'icona' | 'area' | 'livello_min' | 'ordine'> & { id?: string }

export default function Sezioni() {
  const { data, loading, error, reload } = useAsync(getAllSections, [])
  const { toast, confirm } = useUi()
  const [area, setArea] = useState<AreaSezione>('riservata')
  const [f, setF] = useState<Form | null>(null)
  const list = (data ?? []).filter((s) => s.area === area)

  const save = async () => {
    if (!f?.titolo.trim()) return toast('Inserisci il titolo', 'err')
    const slug = f.slug || slugify(f.titolo)
    try {
      if (f.id) await updateSection(f.id, { titolo: f.titolo, slug, icona: f.icona, area: f.area, livello_min: f.area === 'riservata' ? f.livello_min : 0, ordine: f.ordine })
      else await createSection({ titolo: f.titolo, slug, icona: f.icona, area: f.area, livello_min: f.area === 'riservata' ? f.livello_min : 0, ordine: f.ordine, contenuto: `Contenuto della sezione **${f.titolo}**.` })
      toast('Sezione salvata')
      setF(null)
      void reload()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }

  return (
    <div>
      <AreaTitle
        title="Sezioni"
        subtitle="Aggiungi nuove sezioni all'area riservata o capitoli al materiale formativo, e decidi chi può vederle."
        icon={<FileText className="h-5 w-5" />}
        actions={
          <button className="btn-primary" onClick={() => setF({ titolo: '', slug: '', icona: 'file-text', area, livello_min: 1, ordine: Math.max(0, ...list.map((s) => s.ordine)) + 10 })}>
            <Plus className="h-4 w-4" /> Nuova sezione
          </button>
        }
      />
      <div className="mb-5">
        <Tabs value={area} onChange={setArea} items={[{ id: 'riservata', label: 'Area riservata' }, { id: 'formazione', label: 'Materiale formativo (testi del PDF)' }]} />
      </div>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Sezione</th>
                {area === 'riservata' && <th>Visibile da</th>}
                <th className="hidden sm:table-cell">Ordine</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-arma-600/20 text-arma-300">
                        <Icon name={s.icona} className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="font-semibold text-white">{s.titolo}</div>
                        <div className="font-mono text-[11px] text-notte-300">/{s.slug}</div>
                      </div>
                    </div>
                  </td>
                  {area === 'riservata' && (
                    <td>
                      <span className="chip bg-white/10 text-notte-100">{LIVELLI.find((l) => l.id === s.livello_min)?.nome ?? 'Tutti'} in su</span>
                    </td>
                  )}
                  <td className="hidden sm:table-cell">{s.ordine}</td>
                  <td className="whitespace-nowrap text-right">
                    <Link to={`/area-riservata/sezione/${s.slug}`} className="btn-ghost btn-sm mr-1">
                      <Pencil className="h-3.5 w-3.5" /> Contenuto
                    </Link>
                    <button className="rounded-lg p-2 text-notte-200 hover:bg-white/10" onClick={() => setF(s)} aria-label="Impostazioni">
                      <Settings2 className="h-4 w-4" />
                    </button>
                    <button
                      className="rounded-lg p-2 text-notte-300 hover:bg-arma-600/20 hover:text-arma-300"
                      onClick={async () => {
                        if (await confirm({ title: `Eliminare "${s.titolo}"?`, message: 'Il contenuto della sezione verrà cancellato.', danger: true, confirmLabel: 'Elimina' })) {
                          await deleteSection(s.id).catch((e) => toast(String(e.message ?? e), 'err'))
                          void reload()
                        }
                      }}
                      aria-label="Elimina"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal
        open={!!f}
        onClose={() => setF(null)}
        title={f?.id ? 'Impostazioni sezione' : 'Nuova sezione'}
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
              <input className="input" value={f.titolo} onChange={(e) => setF({ ...f, titolo: e.target.value, slug: f.id ? f.slug : slugify(e.target.value) })} />
            </Field>
            <Field label="Indirizzo" hint="Parte finale del link della sezione">
              <input className="input font-mono" value={f.slug} onChange={(e) => setF({ ...f, slug: slugify(e.target.value) })} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Dove">
                <select className="input" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value as AreaSezione })}>
                  <option value="riservata">Area riservata</option>
                  <option value="formazione">Materiale formativo (testi del PDF)</option>
                </select>
              </Field>
              {f.area === 'riservata' && (
                <Field label="Visibile da">
                  <select className="input" value={f.livello_min} onChange={(e) => setF({ ...f, livello_min: Number(e.target.value) })}>
                    {LIVELLI.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.nome} in su
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              <Field label="Ordine">
                <input type="number" className="input" value={f.ordine} onChange={(e) => setF({ ...f, ordine: Number(e.target.value) })} />
              </Field>
              <Field label="Icona">
                <div className="flex items-center gap-2">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-arma-600 text-white">
                    <Icon name={f.icona} />
                  </span>
                  <select className="input" value={f.icona} onChange={(e) => setF({ ...f, icona: e.target.value })}>
                    {ICON_NAMES.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </Field>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
