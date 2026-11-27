import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BookOpenText, Download, ExternalLink, FileDown, Link2 } from 'lucide-react'
import { useAsync, useAuth } from '../lib/app'
import { documentUrl, getDocuments, googlePreviewUrl, isLink } from '../lib/api'
import { bytes, dataBreve } from '../lib/format'
import type { Documento } from '../lib/types'
import { CATEGORIE_DOCUMENTI } from '../data/seed'
import { Emblema } from './Emblema'
import { Modal, Spinner, useUi } from './ui'

/**
 * Elenco dei documenti di una categoria (codice {{documenti:CATEGORIA}} nelle sezioni).
 * I link Google si leggono dentro il sito, gli altri si aprono in una nuova scheda.
 * `header` compare solo se ci sono documenti; `vuoto` sostituisce il messaggio di elenco vuoto (null = niente).
 */
export function DocumentiList({ categoria, header, vuoto }: { categoria: string; header?: ReactNode; vuoto?: ReactNode }) {
  const { data, loading } = useAsync(getDocuments, [])
  const { perms } = useAuth()
  const { toast } = useUi()
  const [lettura, setLettura] = useState<Documento | null>(null)
  const docs = (data ?? []).filter((d) => d.categoria === categoria)
  const nomeCat = CATEGORIE_DOCUMENTI.find((c) => c.id === categoria)?.nome ?? categoria

  if (loading) return vuoto === null ? null : <Spinner />
  if (!docs.length) {
    if (vuoto !== undefined) return <>{vuoto}</>
    return (
      <div className="not-prose border border-dashed border-white/15 bg-white/[0.02] px-5 py-6 text-center">
        <p className="font-semibold text-notte-100">Nessun documento caricato al momento.</p>
        <p className="mt-1 text-sm text-notte-300">
          Quando il Comando caricherà un documento nella categoria «{nomeCat}», lo troverai qui.
          {perms.documenti && (
            <>
              {' '}
              <Link to="/area-riservata/documenti" className="text-oro-300 underline underline-offset-2">
                Caricalo da Documenti
              </Link>
              .
            </>
          )}
        </p>
      </div>
    )
  }

  const apri = async (d: Documento) => {
    try {
      const url = await documentUrl(d)
      if (!url) throw new Error('File non disponibile')
      window.open(url, '_blank', 'noopener')
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }
  const leggibile = (d: Documento) => isLink(d) && !!googlePreviewUrl(d.path)

  return (
    <div className="not-prose">
      {header}
      <div className="grid gap-3 sm:grid-cols-2">
        {docs.map((d) => (
          <button key={d.id} onClick={() => (leggibile(d) ? setLettura(d) : apri(d))} className="card card-hover flex items-center gap-3 p-4 text-left">
            <Emblema size={40} tono="notte">
              {isLink(d) ? <Link2 className="h-4 w-4" /> : <FileDown className="h-4 w-4" />}
            </Emblema>
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold text-white">{d.titolo}</div>
              <div className="text-xs text-notte-300">
                {dataBreve(d.created_at)} · {isLink(d) ? 'Link' : bytes(d.size)}
              </div>
            </div>
            <span className="flex shrink-0 items-center gap-1 text-xs font-semibold uppercase tracking-wider text-oro-300">
              {leggibile(d) ? <BookOpenText className="h-4 w-4" /> : isLink(d) ? <ExternalLink className="h-4 w-4" /> : <Download className="h-4 w-4" />}
              {leggibile(d) ? 'Leggi' : 'Apri'}
            </span>
          </button>
        ))}
      </div>

      <Modal
        open={!!lettura}
        onClose={() => setLettura(null)}
        title={lettura?.titolo ?? ''}
        wide
        footer={
          lettura && (
            <button className="btn-ghost" onClick={() => apri(lettura)}>
              <ExternalLink className="h-4 w-4" /> Apri su Google
            </button>
          )
        }
      >
        {lettura && (
          <iframe src={googlePreviewUrl(lettura.path) ?? undefined} title={lettura.titolo} className="h-[70vh] w-full rounded-md border border-white/10 bg-white" allow="autoplay" />
        )}
      </Modal>
    </div>
  )
}
