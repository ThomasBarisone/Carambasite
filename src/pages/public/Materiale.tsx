import { Download, Eye, FileText } from 'lucide-react'
import { PageHero } from '../../components/Brand'
import { DocumentiList } from '../../components/DocumentiList'
import { bytes } from '../../lib/format'
import { MATERIALE_PDF } from '../../data/materialePdf'

const pdf = MATERIALE_PDF

export default function Materiale() {
  return (
    <>
      <PageHero
        eyebrow="Formazione"
        title="Materiale formativo"
        subtitle="Tutto quello che un aspirante carabiniere deve sapere: storia, simboli, gradi, reparti, polizia giudiziaria, direttive della Procura e procedure operative."
      />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <section className="card overflow-hidden" aria-labelledby="scarica-titolo">
          <div className="grid items-center gap-8 p-6 sm:p-10 md:grid-cols-[minmax(0,280px)_1fr] lg:gap-14">
            <a href={pdf.file} target="_blank" rel="noopener" className="group relative order-last mx-auto block w-40 sm:w-52 md:order-none md:w-full" aria-label="Apri il PDF del materiale formativo">
              <span aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 bg-notte-800 ring-1 ring-white/10" />
              <span aria-hidden className="absolute inset-0 translate-x-1.5 translate-y-1.5 bg-notte-700 ring-1 ring-white/10" />
              <img
                src="/img/materiale-copertina.jpg"
                alt="Copertina del materiale formativo"
                width={794}
                height={1121}
                loading="lazy"
                className="relative block w-full ring-1 ring-white/15 transition duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-1"
              />
            </a>

            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                <span className="chip bg-arma-600/20 text-arma-200">
                  <FileText className="h-3.5 w-3.5" /> PDF
                </span>
                <span className="chip bg-white/10 text-notte-100">{pdf.pagine} pagine</span>
                <span className="chip bg-white/10 text-notte-100">{bytes(pdf.byte)}</span>
              </div>
              <h2 id="scarica-titolo" className="mt-4 text-3xl uppercase sm:text-4xl">
                Scarica il materiale formativo
              </h2>
              <div className="doppia-banda mt-4" />
              <p className="mt-5 max-w-xl text-notte-100">
                Il manuale completo per prepararti all'ingresso nell'Arma su Roma Sovrana RP: un unico documento da leggere sul telefono o da stampare.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a href={pdf.file} download={pdf.nomeDownload} className="btn-primary justify-center">
                  <Download className="h-4 w-4" /> Scarica materiale formativo
                </a>
                <a href={pdf.file} target="_blank" rel="noopener" className="btn-ghost justify-center">
                  <Eye className="h-4 w-4" /> Apri il PDF
                </a>
              </div>
              <p className="mt-4 text-xs text-notte-300">Edizione {pdf.edizione}</p>
            </div>
          </div>

          <div className="border-t border-white/10 bg-notte-950/40 px-6 py-7 sm:px-10">
            <div className="mb-4 flex items-center gap-3 font-display text-xs uppercase tracking-[0.25em] text-oro-300">
              <span className="h-px w-5 bg-arma-500" />
              Cosa contiene
            </div>
            <ol className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {pdf.capitoli.map((t, i) => (
                <li key={t} className="flex items-baseline gap-3 text-sm text-notte-100">
                  <span className="font-display text-arma-400">{String(i + 1).padStart(2, '0')}</span>
                  {t}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <DocumentiList
          categoria="materiale"
          vuoto={null}
          header={
            <h2 className="mb-4 mt-12 flex items-center gap-3 text-xl uppercase">
              <span className="doppia-banda-v" /> Altri documenti formativi
            </h2>
          }
        />
      </div>
    </>
  )
}
