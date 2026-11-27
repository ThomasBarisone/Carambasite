import { Children, isValidElement, useRef, useState, type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Bold, Eye, FileDown, Heading2, Heading3, ImagePlus, Italic, List, ListOrdered, Pencil, Quote, Table } from 'lucide-react'
import { useApp, useAsync } from '../lib/app'
import { documentUrl, getDocuments, isLink, uploadImage } from '../lib/api'
import { bytes, dataBreve } from '../lib/format'
import { LIVELLI, type Documento } from '../lib/types'
import { Insegna } from './Insegna'
import { Emblema } from './Emblema'
import { Spinner, useUi } from './ui'

function textOf(children: ReactNode): string {
  let s = ''
  Children.forEach(children, (c) => {
    if (typeof c === 'string') s += c
    else if (isValidElement<{ children?: ReactNode }>(c)) s += textOf(c.props.children)
  })
  return s
}

export function GradiGrid() {
  const { ranks } = useApp()
  return (
    <div className="not-prose space-y-6">
      {LIVELLI.map((l) => {
        const rs = ranks.filter((r) => r.livello === l.id)
        if (!rs.length) return null
        return (
          <div key={l.id}>
            <div className="mb-3 flex items-center gap-3">
              <span className="chip bg-arma-600/20 text-arma-200">{l.nome}</span>
              <span className="h-px flex-1 bg-white/10" />
            </div>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
              {rs.map((r) => (
                <div key={r.id} className="group flex flex-col items-center gap-2 rounded-xl border border-white/5 bg-white/[0.02] p-3 text-center transition hover:border-oro-500/30 hover:bg-white/[0.05]">
                  <Insegna code={r.insegna} size={84} title={r.nome} className="drop-shadow-lg transition group-hover:scale-105" />
                  <span className="text-[11px] font-semibold leading-tight text-slate-200">{r.nome}</span>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function DocumentiList({ categoria }: { categoria: string }) {
  const { data, loading } = useAsync(getDocuments, [])
  const { toast } = useUi()
  const docs = (data ?? []).filter((d) => d.categoria === categoria)
  if (loading) return <Spinner />
  if (!docs.length) return <p className="text-sm italic text-notte-300">Nessun documento caricato al momento.</p>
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
    <div className="not-prose grid gap-3 sm:grid-cols-2">
      {docs.map((d) => (
        <button key={d.id} onClick={() => apri(d)} className="card card-hover flex items-center gap-3 p-4 text-left">
          <Emblema size={40} tono="notte">
            <FileDown className="h-4 w-4" />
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
  )
}

export function Markdown({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`prose-rsrp ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p({ children }) {
            const t = textOf(children).trim()
            const m = t.match(/^\{\{(\w+)(?::([\w-]+))?\}\}$/)
            if (m) {
              if (m[1] === 'gradi') return <GradiGrid />
              if (m[1] === 'documenti') return <DocumentiList categoria={m[2] ?? 'materiale'} />
            }
            return <p>{children}</p>
          },
          table({ children }) {
            return (
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table>{children}</table>
              </div>
            )
          },
          a({ href, children }) {
            const ext = href?.startsWith('http')
            return (
              <a href={href} target={ext ? '_blank' : undefined} rel={ext ? 'noopener noreferrer' : undefined}>
                {children}
              </a>
            )
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  )
}

export function MarkdownEditor({ value, onChange, minRows = 16 }: { value: string; onChange: (v: string) => void; minRows?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState(false)
  const [uploading, setUploading] = useState(false)
  const { toast } = useUi()

  const wrap = (before: string, after = '', placeholder = 'testo') => {
    const el = ref.current
    if (!el) return
    const { selectionStart: s, selectionEnd: e } = el
    const sel = value.slice(s, e) || placeholder
    const next = value.slice(0, s) + before + sel + after + value.slice(e)
    onChange(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(s + before.length, s + before.length + sel.length)
    })
  }
  const linePrefix = (prefix: string) => {
    const el = ref.current
    if (!el) return
    const s = el.selectionStart
    const lineStart = value.lastIndexOf('\n', s - 1) + 1
    onChange(value.slice(0, lineStart) + prefix + value.slice(lineStart))
    requestAnimationFrame(() => el.focus())
  }
  const insert = (text: string) => {
    const el = ref.current
    const s = el?.selectionStart ?? value.length
    onChange(value.slice(0, s) + text + value.slice(s))
  }
  const onImage = async (f: File | undefined) => {
    if (!f) return
    setUploading(true)
    try {
      const url = await uploadImage(f, 'sezioni')
      insert(`\n\n![${f.name.replace(/\.[^.]+$/, '')}](${url})\n\n`)
      toast('Immagine inserita')
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const tools: { icon: ReactNode; label: string; run: () => void }[] = [
    { icon: <Bold className="h-4 w-4" />, label: 'Grassetto', run: () => wrap('**', '**') },
    { icon: <Italic className="h-4 w-4" />, label: 'Corsivo', run: () => wrap('*', '*') },
    { icon: <Heading2 className="h-4 w-4" />, label: 'Titolo', run: () => linePrefix('## ') },
    { icon: <Heading3 className="h-4 w-4" />, label: 'Sottotitolo', run: () => linePrefix('### ') },
    { icon: <List className="h-4 w-4" />, label: 'Elenco puntato', run: () => linePrefix('- ') },
    { icon: <ListOrdered className="h-4 w-4" />, label: 'Elenco numerato', run: () => linePrefix('1. ') },
    { icon: <Quote className="h-4 w-4" />, label: 'Citazione / avviso', run: () => linePrefix('> ') },
    { icon: <Table className="h-4 w-4" />, label: 'Tabella', run: () => insert('\n\n| Colonna 1 | Colonna 2 |\n|---|---|\n| valore | valore |\n') },
  ]

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-notte-950/60">
      <div className="flex flex-wrap items-center gap-1 border-b border-white/10 bg-notte-900/80 p-1.5">
        {!preview &&
          tools.map((t) => (
            <button key={t.label} type="button" title={t.label} aria-label={t.label} onClick={t.run} className="rounded-lg p-2 text-notte-100 hover:bg-white/10 hover:text-white">
              {t.icon}
            </button>
          ))}
        {!preview && (
          <button type="button" title="Inserisci immagine" onClick={() => fileRef.current?.click()} className="rounded-lg p-2 text-notte-100 hover:bg-white/10 hover:text-white" disabled={uploading}>
            {uploading ? <Spinner className="h-4 w-4" /> : <ImagePlus className="h-4 w-4" />}
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onImage(e.target.files?.[0])} />
        <div className="ml-auto">
          <button type="button" onClick={() => setPreview((p) => !p)} className="btn-ghost btn-sm">
            {preview ? <Pencil className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {preview ? 'Modifica' : 'Anteprima'}
          </button>
        </div>
      </div>
      {preview ? (
        <div className="max-h-[60vh] overflow-y-auto p-5">
          <Markdown text={value} />
        </div>
      ) : (
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={minRows}
          className="block w-full resize-y bg-transparent p-4 font-mono text-[13px] leading-relaxed text-slate-100 focus:outline-none"
          spellCheck
        />
      )}
      <div className="border-t border-white/10 px-4 py-2 text-[11px] text-notte-300">
        Formato Markdown · codici speciali: <code className="text-oro-300">{'{{gradi}}'}</code> mostra le controspalline,{' '}
        <code className="text-oro-300">{'{{documenti:materiale}}'}</code> elenca i PDF di una categoria ({LIVELLI.length} livelli di accesso disponibili)
      </div>
    </div>
  )
}
