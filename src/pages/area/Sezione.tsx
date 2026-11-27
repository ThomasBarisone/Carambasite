import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Save, X } from 'lucide-react'
import { Icon } from '../../components/Icon'
import { Markdown, MarkdownEditor } from '../../components/Markdown'
import { AreaTitle, Empty, ErrorBox, Loading, useUi } from '../../components/ui'
import { getSection, updateSection } from '../../lib/api'
import { useAsync, useAuth } from '../../lib/app'
import { dataOra } from '../../lib/format'
import { LIVELLI } from '../../lib/types'

export default function SezionePage() {
  const { slug = '' } = useParams()
  const { perms } = useAuth()
  const { toast } = useUi()
  const { data: sez, loading, error, reload, setData } = useAsync(() => getSection(slug), [slug])
  const [edit, setEdit] = useState(false)
  const [titolo, setTitolo] = useState('')
  const [testo, setTesto] = useState('')
  const [saving, setSaving] = useState(false)

  if (loading) return <Loading />
  if (error) return <ErrorBox message={error} onRetry={reload} />
  if (!sez) return <Empty title="Sezione non trovata">La sezione non esiste oppure il tuo grado non consente di vederla.</Empty>

  const startEdit = () => {
    setTitolo(sez.titolo)
    setTesto(sez.contenuto)
    setEdit(true)
  }
  const save = async () => {
    setSaving(true)
    try {
      const upd = await updateSection(sez.id, { titolo, contenuto: testo })
      setData(upd)
      setEdit(false)
      toast('Sezione salvata')
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    } finally {
      setSaving(false)
    }
  }

  const livello = sez.area === 'riservata' ? LIVELLI.find((l) => l.id === sez.livello_min)?.nome : sez.area === 'formazione' ? 'Testi del PDF del materiale formativo' : 'Pubblica'

  return (
    <div>
      {sez.area === 'formazione' && (
        <Link to="/area-riservata/formazione" className="mb-4 inline-flex items-center gap-1.5 text-sm text-notte-200 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Materiale formativo
        </Link>
      )}
      <AreaTitle
        title={edit ? 'Modifica sezione' : sez.titolo}
        subtitle={
          <>
            Visibile a: <b className="text-notte-100">{livello}{sez.area === 'riservata' ? ' e superiori' : ''}</b> · aggiornata {dataOra(sez.updated_at)}
          </>
        }
        icon={<Icon name={sez.icona} />}
        actions={
          perms.contenuti &&
          (edit ? (
            <>
              <button className="btn-ghost" onClick={() => setEdit(false)} disabled={saving}>
                <X className="h-4 w-4" /> Annulla
              </button>
              <button className="btn-gold" onClick={save} disabled={saving}>
                <Save className="h-4 w-4" /> {saving ? 'Salvataggio…' : 'Salva'}
              </button>
            </>
          ) : (
            <button className="btn-ghost" onClick={startEdit}>
              <Pencil className="h-4 w-4" /> Modifica
            </button>
          ))
        }
      />
      {edit ? (
        <div className="space-y-4">
          <label className="block">
            <span className="label">Titolo</span>
            <input className="input" value={titolo} onChange={(e) => setTitolo(e.target.value)} />
          </label>
          <MarkdownEditor value={testo} onChange={setTesto} minRows={22} />
        </div>
      ) : (
        <div className="card p-6 sm:p-8">
          {sez.contenuto.trim() ? <Markdown text={sez.contenuto} /> : <p className="text-sm italic text-notte-300">Questa sezione è vuota.</p>}
        </div>
      )}
    </div>
  )
}
