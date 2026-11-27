import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import { PageHero } from '../../components/Brand'
import { Icon } from '../../components/Icon'
import { Emblema } from '../../components/Emblema'
import { Markdown } from '../../components/Markdown'
import { ErrorBox, Loading } from '../../components/ui'
import { getSections } from '../../lib/api'
import { useAsync, useAuth } from '../../lib/app'

export default function Materiale() {
  const { data, loading, error, reload } = useAsync(() => getSections('formazione'), [])
  const { perms } = useAuth()
  const [active, setActive] = useState<string>('')
  const capitoli = data ?? []

  useEffect(() => {
    if (!capitoli.length) return
    const obs = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: '-20% 0px -70% 0px' },
    )
    capitoli.forEach((c) => {
      const el = document.getElementById(c.slug)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [capitoli])

  return (
    <>
      <PageHero eyebrow="Formazione" title="Materiale formativo" subtitle="Tutto quello che un aspirante carabiniere deve sapere: storia, simboli, gradi, reparti, polizia giudiziaria, direttive della Procura e procedure operative." />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorBox message={error} onRetry={reload} />
        ) : (
          <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
            <nav className="hidden lg:block" aria-label="Capitoli">
              <div className="sticky top-24 space-y-1">
                <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-notte-300">Capitoli</div>
                {capitoli.map((c, i) => (
                  <a
                    key={c.id}
                    href={`#${c.slug}`}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${active === c.slug ? 'bg-arma-600/20 text-white' : 'text-notte-100 hover:bg-white/5 hover:text-white'}`}
                  >
                    <span className={`font-display text-xs ${active === c.slug ? 'text-arma-300' : 'text-notte-300'}`}>{String(i + 1).padStart(2, '0')}</span>
                    {c.titolo}
                  </a>
                ))}
              </div>
            </nav>
            <div className="min-w-0 space-y-8">
              <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
                {capitoli.map((c) => (
                  <a key={c.id} href={`#${c.slug}`} className="chip shrink-0 bg-white/10 py-1.5 text-notte-100">
                    {c.titolo}
                  </a>
                ))}
              </div>
              {capitoli.map((c, i) => (
                <article key={c.id} id={c.slug} className="card scroll-mt-24 overflow-hidden">
                  <header className="relative flex items-center gap-4 overflow-hidden border-b border-white/10 bg-gradient-to-r from-arma-600/15 to-transparent px-6 py-5 sm:px-8">
                    <span aria-hidden className="numero-sezione absolute -bottom-4 right-24 hidden text-[96px] sm:block">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <Emblema size={50} stitched>
                      <Icon name={c.icona} className="h-5 w-5" />
                    </Emblema>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-xs tracking-[0.25em] text-oro-300">CAPITOLO {String(i + 1).padStart(2, '0')}</div>
                      <h2 className="text-2xl uppercase sm:text-3xl">{c.titolo}</h2>
                    </div>
                    {perms.contenuti && (
                      <Link to={`/area-riservata/sezione/${c.slug}`} className="btn-ghost btn-sm" title="Modifica capitolo">
                        <Pencil className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Modifica</span>
                      </Link>
                    )}
                  </header>
                  <div className="px-6 py-7 sm:px-8">
                    <Markdown text={c.contenuto} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
