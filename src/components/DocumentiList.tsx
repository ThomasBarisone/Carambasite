import type { ReactNode } from 'react'
import { FileDown, Link2 } from 'lucide-react'
import { useAsync } from '../lib/app'
import { documentUrl, getDocuments, isLink } from '../lib/api'
import { bytes, dataBreve } from '../lib/format'
import type { Documento } from '../lib/types'
import { Emblema } from './Emblema'
import { Spinner, useUi } from './ui'

const NESSUNO = <p className="text-sm italic text-notte-300">Nessun documento caricato al momento.</p>

/** Elenco dei documenti di una categoria. `header` compare solo se ci sono documenti; `vuoto` sostituisce il messaggio di elenco vuoto. */
export function DocumentiList({ categoria, header, vuoto = NESSUNO }: { categoria: string; header?: ReactNode; vuoto?: ReactNode }) {
  const { data, loading } = useAsync(getDocuments, [])
  const { toast } = useUi()
  const docs = (data ?? []).filter((d) => d.categoria === categoria)
  if (loading) return vuoto === null ? null : <Spinner />
  if (!docs.length) return <>{vuoto}</>
  const apri = async (d: Documento) => {
    try {
      const url = await documentUrl(d)
      if (!url) throw new Error('File non disponibile')
      window.open(url, '_blank', 'noopener')
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }
  return (
    <div className="not-prose">
      {header}
      <div className="grid gap-3 sm:grid-cols-2">
        {docs.map((d) => (
          <button key={d.id} onClick={() => apri(d)} className="card card-hover flex items-center gap-3 p-4 text-left">
            <Emblema size={40} tono="notte">
              {isLink(d) ? <Link2 className="h-4 w-4" /> : <FileDown className="h-4 w-4" />}
            </Emblema>
            <div className="min-w-0">
              <div className="truncate font-semibold text-white">{d.titolo}</div>
              <div className="text-xs text-notte-300">
                {dataBreve(d.created_at)} · {isLink(d) ? 'Link' : bytes(d.size)}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
