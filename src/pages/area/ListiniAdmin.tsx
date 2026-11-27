import { useMemo, useState } from 'react'
import { Pencil, Plus, Receipt, Search, Trash2 } from 'lucide-react'
import { AreaTitle, ErrorBox, Field, Loading, Modal, Tabs, useUi } from '../../components/ui'
import { deleteListinoItem, getListino, saveListinoItem } from '../../lib/api'
import { useAsync } from '../../lib/app'
import { euro, mesi } from '../../lib/format'
import type { ListinoItem, ListinoTipo } from '../../lib/types'

const NOMI: Record<ListinoTipo, string> = { cp: 'Codice Penale', cds: 'Codice della Strada', attestati: 'Attestati' }

export default function ListiniAdmin() {
  const { data, loading, error, reload } = useAsync(getListino, [])
  const { toast, confirm } = useUi()
  const [tab, setTab] = useState<ListinoTipo>('cp')
  const [q, setQ] = useState('')
  const [f, setF] = useState<Partial<ListinoItem> | null>(null)
  const items = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (data ?? []).filter((i) => i.listino === tab && (!s || `${i.articolo} ${i.rubrica} ${i.categoria}`.toLowerCase().includes(s)))
  }, [data, tab, q])
  const categorie = useMemo(() => [...new Set((data ?? []).filter((i) => i.listino === tab).map((i) => i.categoria))], [data, tab])

  const nuovo = () => {
    const max = Math.max(0, ...(data ?? []).filter((i) => i.listino === tab).map((i) => i.ordine))
    setF({ listino: tab, categoria: categorie[0] ?? '', articolo: '', rubrica: '', descrizione: '', note: '', importo: null, mesi: null, punti: null, accessoria: '', ordine: max + 10 })
  }
  const save = async () => {
    if (!f?.rubrica?.trim()) return toast('Inserisci il nome della voce', 'err')
    try {
      await saveListinoItem(f)
      toast('Voce salvata')
      setF(null)
      void reload()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }
  const elimina = async (i: ListinoItem) => {
    if (!(await confirm({ title: 'Eliminare la voce?', message: `${i.articolo} ${i.rubrica}`, danger: true, confirmLabel: 'Elimina' }))) return
    try {
      await deleteListinoItem(i.id)
      void reload()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }
  const num = (v: string) => (v === '' ? null : Number(v))

  return (
    <div>
      <AreaTitle
        title="Gestione listini"
        subtitle="Aggiungi, modifica o elimina reati, sanzioni e attestati. Le modifiche sono subito visibili sul sito."
        icon={<Receipt className="h-5 w-5" />}
        actions={
          <button className="btn-primary" onClick={nuovo}>
            <Plus className="h-4 w-4" /> Nuova voce
          </button>
        }
      />
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={tab} onChange={setTab} items={(Object.keys(NOMI) as ListinoTipo[]).map((k) => ({ id: k, label: NOMI[k] }))} />
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-notte-300" />
          <input className="input pl-10" placeholder="Cerca…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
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
                <th>Articolo</th>
                <th>Voce</th>
                <th className="hidden md:table-cell">Categoria</th>
                <th className="text-right">{tab === 'attestati' ? 'Prezzo' : 'Multa'}</th>
                {tab !== 'attestati' && <th className="hidden text-right sm:table-cell">Mesi</th>}
                {tab === 'cds' && <th className="hidden text-right sm:table-cell">Punti</th>}
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td className="whitespace-nowrap text-xs text-oro-300">{i.articolo || '—'}</td>
                  <td className="font-semibold text-white">{i.rubrica}</td>
                  <td className="hidden text-notte-100 md:table-cell">{i.categoria}</td>
                  <td className="text-right tabular-nums">{euro(i.importo)}</td>
                  {tab !== 'attestati' && <td className="hidden text-right sm:table-cell">{mesi(i.mesi)}</td>}
                  {tab === 'cds' && <td className="hidden text-right sm:table-cell">{i.punti ?? '—'}</td>}
                  <td className="whitespace-nowrap text-right">
                    <button className="rounded-lg p-2 text-notte-200 hover:bg-white/10 hover:text-white" onClick={() => setF(i)} aria-label="Modifica">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button className="rounded-lg p-2 text-notte-300 hover:bg-arma-600/20 hover:text-arma-300" onClick={() => elimina(i)} aria-label="Elimina">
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
        title={f?.id ? 'Modifica voce' : `Nuova voce — ${NOMI[tab]}`}
        wide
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
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Articolo">
                <input className="input" value={f.articolo ?? ''} onChange={(e) => setF({ ...f, articolo: e.target.value })} placeholder="Es. Art. 624 c.p." />
              </Field>
              <Field label="Voce / rubrica *" className="sm:col-span-2">
                <input className="input" value={f.rubrica ?? ''} onChange={(e) => setF({ ...f, rubrica: e.target.value })} />
              </Field>
              <Field label="Categoria">
                <input className="input" list="cat-list" value={f.categoria ?? ''} onChange={(e) => setF({ ...f, categoria: e.target.value })} />
                <datalist id="cat-list">
                  {categorie.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </Field>
              <Field label={f.listino === 'attestati' ? 'Prezzo (€)' : 'Multa (€)'}>
                <input type="number" min={0} className="input" value={f.importo ?? ''} onChange={(e) => setF({ ...f, importo: num(e.target.value) })} />
              </Field>
              {f.listino !== 'attestati' && (
                <Field label="Mesi di reclusione">
                  <input type="number" min={0} className="input" value={f.mesi ?? ''} onChange={(e) => setF({ ...f, mesi: num(e.target.value) })} />
                </Field>
              )}
              {f.listino === 'cds' && (
                <Field label="Punti patente tolti">
                  <input type="number" min={0} className="input" value={f.punti ?? ''} onChange={(e) => setF({ ...f, punti: num(e.target.value) })} />
                </Field>
              )}
              <Field label="Ordine" hint="Numero più basso = più in alto">
                <input type="number" className="input" value={f.ordine ?? 0} onChange={(e) => setF({ ...f, ordine: Number(e.target.value) })} />
              </Field>
            </div>
            <Field label="Descrizione">
              <textarea className="input min-h-24" value={f.descrizione ?? ''} onChange={(e) => setF({ ...f, descrizione: e.target.value })} />
            </Field>
            {f.listino !== 'attestati' && (
              <Field label="Sanzione accessoria">
                <input className="input" value={f.accessoria ?? ''} onChange={(e) => setF({ ...f, accessoria: e.target.value })} placeholder="Es. Sequestro del veicolo" />
              </Field>
            )}
            <Field label="Note" hint='Scrivi "Perquisizione vietata con solo questo reato" per mostrare l&apos;avviso'>
              <input className="input" value={f.note ?? ''} onChange={(e) => setF({ ...f, note: e.target.value })} />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  )
}
