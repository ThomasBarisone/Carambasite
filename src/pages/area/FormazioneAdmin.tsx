import { Link } from 'react-router-dom'
import { BookMarked, Download, ExternalLink, Pencil } from 'lucide-react'
import { Icon } from '../../components/Icon'
import { Emblema } from '../../components/Emblema'
import { AreaTitle, ErrorBox, Loading } from '../../components/ui'
import { getSections } from '../../lib/api'
import { useAsync, useAuth } from '../../lib/app'
import { bytes, dataOra } from '../../lib/format'
import { MATERIALE_PDF as pdf } from '../../data/materialePdf'

export default function FormazioneAdmin() {
  const { perms } = useAuth()
  const { data, loading, error, reload } = useAsync(() => getSections('formazione'), [])
  return (
    <div>
      <AreaTitle
        title="Materiale formativo"
        subtitle="La pagina pubblica “Materiale formativo” mostra il PDF da scaricare. Altri PDF si caricano in Documenti con categoria “Materiale formativo” e spunta “pubblico”: compaiono sotto quello principale."
        icon={<BookMarked className="h-5 w-5" />}
        actions={
          <Link to="/materiale-formativo" target="_blank" className="btn-ghost">
            <ExternalLink className="h-4 w-4" /> Vedi la pagina
          </Link>
        }
      />
      <div className="card mb-8 flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
        <img src="/img/materiale-copertina.jpg" alt="" className="h-24 w-auto ring-1 ring-white/10" />
        <div className="min-w-0 flex-1">
          <div className="font-semibold text-white">PDF pubblicato sul sito</div>
          <div className="text-sm text-notte-200">
            {pdf.pagine} pagine · {bytes(pdf.byte)} · edizione {pdf.edizione}
          </div>
        </div>
        <a href={pdf.file} target="_blank" rel="noopener" className="btn-ghost btn-sm">
          <Download className="h-3.5 w-3.5" /> Apri il PDF
        </a>
      </div>
      <h2 className="mb-1 text-lg uppercase">Testi dei capitoli</h2>
      <p className="mb-4 text-sm text-notte-200">Sono i testi da cui è stato creato il PDF. Modificarli non cambia il PDF già pubblicato: per una nuova edizione il PDF va rigenerato.</p>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : (
        <div className="space-y-2">
          {(data ?? []).map((s, i) => (
            <Link key={s.id} to={`/area-riservata/sezione/${s.slug}`} className="card card-hover flex items-center gap-4 p-4">
              <span className="font-display text-sm text-notte-300">{String(i + 1).padStart(2, '0')}</span>
              <Emblema size={38} tono="notte">
                <Icon name={s.icona} className="h-4 w-4" />
              </Emblema>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-white">{s.titolo}</div>
                <div className="text-xs text-notte-300">Aggiornato {dataOra(s.updated_at)}</div>
              </div>
              <Pencil className="h-4 w-4 text-notte-300" />
            </Link>
          ))}
        </div>
      )}
      {perms.admin && (
        <p className="mt-6 text-sm text-notte-200">
          Per aggiungere, riordinare o eliminare capitoli vai in{' '}
          <Link to="/area-riservata/admin/sezioni" className="text-oro-300 underline">
            Amministrazione → Sezioni
          </Link>
          .
        </p>
      )}
    </div>
  )
}
