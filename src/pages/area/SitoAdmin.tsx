import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ExternalLink, Globe, ImagePlus, Plus, Save, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Icon, ICON_NAMES } from '../../components/Icon'
import { AreaTitle, Field, useUi } from '../../components/ui'
import { saveSetting, uploadImage } from '../../lib/api'
import { useApp } from '../../lib/app'
import type { FotoGalleria, Reparto, Settings } from '../../lib/types'

export default function SitoAdmin() {
  const { settings, reloadSettings } = useApp()
  const { toast } = useUi()
  const [s, setS] = useState<Settings>(settings)
  const [busy, setBusy] = useState(false)
  const heroRef = useRef<HTMLInputElement>(null)
  const galRef = useRef<HTMLInputElement>(null)
  useEffect(() => setS(settings), [settings])

  const salva = async (keys: (keyof Settings)[]) => {
    setBusy(true)
    try {
      for (const k of keys) await saveSetting(k, s[k] as never)
      await reloadSettings()
      toast('Modifiche pubblicate sul sito')
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    } finally {
      setBusy(false)
    }
  }
  const setRep = (i: number, patch: Partial<Reparto>) => setS({ ...s, reparti: s.reparti.map((r, k) => (k === i ? { ...r, ...patch } : r)) })
  const move = <T,>(arr: T[], i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= arr.length) return arr
    const a = [...arr]
    ;[a[i], a[j]] = [a[j], a[i]]
    return a
  }

  return (
    <div className="space-y-6">
      <AreaTitle
        title="Sito pubblico"
        subtitle="Testi e immagini della home page."
        icon={<Globe className="h-5 w-5" />}
        actions={
          <Link to="/" target="_blank" className="btn-ghost">
            <ExternalLink className="h-4 w-4" /> Apri il sito
          </Link>
        }
      />

      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="text-lg uppercase">Copertina</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Titolo">
            <input className="input" value={s.hero_titolo} onChange={(e) => setS({ ...s, hero_titolo: e.target.value })} />
          </Field>
          <Field label="Sottotitolo">
            <input className="input" value={s.hero_sottotitolo} onChange={(e) => setS({ ...s, hero_sottotitolo: e.target.value })} />
          </Field>
          <Field label="Motto">
            <input className="input" value={s.hero_motto} onChange={(e) => setS({ ...s, hero_motto: e.target.value })} />
          </Field>
        </div>
        <div>
          <span className="label">Immagine di sfondo (facoltativa)</span>
          <div className="flex flex-wrap items-center gap-3">
            {s.hero_immagine ? <img src={s.hero_immagine} alt="" className="h-20 w-36 rounded-lg border border-white/10 object-cover" /> : <div className="grid h-20 w-36 place-items-center rounded-lg border border-dashed border-white/15 text-xs text-notte-300">Sfondo animato</div>}
            <button className="btn-ghost btn-sm" onClick={() => heroRef.current?.click()}>
              <ImagePlus className="h-3.5 w-3.5" /> Carica screenshot
            </button>
            {s.hero_immagine && (
              <button className="btn-danger btn-sm" onClick={() => setS({ ...s, hero_immagine: '' })}>
                Rimuovi
              </button>
            )}
            <input
              ref={heroRef}
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                try {
                  const url = await uploadImage(f, 'sito')
                  setS((x) => ({ ...x, hero_immagine: url }))
                } catch (err) {
                  toast(err instanceof Error ? err.message : String(err), 'err')
                }
              }}
            />
          </div>
        </div>
        <Field label="Chi siamo">
          <textarea className="input min-h-24" value={s.chi_siamo} onChange={(e) => setS({ ...s, chi_siamo: e.target.value })} />
        </Field>
        <Field label="Testo del bando">
          <textarea className="input min-h-20" value={s.bando_testo} onChange={(e) => setS({ ...s, bando_testo: e.target.value })} />
        </Field>
        <button className="btn-gold" disabled={busy} onClick={() => salva(['hero_titolo', 'hero_sottotitolo', 'hero_motto', 'hero_immagine', 'chi_siamo', 'bando_testo'])}>
          <Save className="h-4 w-4" /> Salva copertina e testi
        </button>
      </section>

      <section className="card space-y-4 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg uppercase">Reparti</h2>
          <button className="btn-ghost btn-sm" onClick={() => setS({ ...s, reparti: [...s.reparti, { sigla: 'NUOVO', titolo: 'Nuovo reparto', descrizione: '', icona: 'shield' }] })}>
            <Plus className="h-3.5 w-3.5" /> Aggiungi
          </button>
        </div>
        <div className="space-y-3">
          {s.reparti.map((r, i) => (
            <div key={i} className="grid gap-3 rounded-xl border border-white/10 p-3 md:grid-cols-[120px_1fr_150px_auto]">
              <input className="input" value={r.sigla} onChange={(e) => setRep(i, { sigla: e.target.value })} placeholder="Sigla" aria-label="Sigla" />
              <div className="space-y-2">
                <input className="input" value={r.titolo} onChange={(e) => setRep(i, { titolo: e.target.value })} placeholder="Nome" aria-label="Nome" />
                <textarea className="input min-h-16" value={r.descrizione} onChange={(e) => setRep(i, { descrizione: e.target.value })} placeholder="Descrizione" aria-label="Descrizione" />
              </div>
              <div className="flex items-start gap-2">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-arma-600 text-white">
                  <Icon name={r.icona} />
                </span>
                <select className="input" value={r.icona} onChange={(e) => setRep(i, { icona: e.target.value })} aria-label="Icona">
                  {ICON_NAMES.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-1 md:flex-col">
                <button className="rounded-lg p-2 hover:bg-white/10" onClick={() => setS({ ...s, reparti: move(s.reparti, i, -1) })} aria-label="Su">
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button className="rounded-lg p-2 hover:bg-white/10" onClick={() => setS({ ...s, reparti: move(s.reparti, i, 1) })} aria-label="Giù">
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button className="rounded-lg p-2 text-arma-300 hover:bg-arma-600/20" onClick={() => setS({ ...s, reparti: s.reparti.filter((_, k) => k !== i) })} aria-label="Rimuovi">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <button className="btn-gold" disabled={busy} onClick={() => salva(['reparti'])}>
          <Save className="h-4 w-4" /> Salva reparti
        </button>
      </section>

      <section className="card space-y-4 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg uppercase">Galleria foto</h2>
          <button className="btn-ghost btn-sm" onClick={() => galRef.current?.click()}>
            <ImagePlus className="h-3.5 w-3.5" /> Aggiungi foto
          </button>
          <input
            ref={galRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={async (e) => {
              const files = [...(e.target.files ?? [])]
              const nuove: FotoGalleria[] = []
              for (const f of files) {
                try {
                  nuove.push({ url: await uploadImage(f, 'galleria'), didascalia: '' })
                } catch (err) {
                  toast(err instanceof Error ? err.message : String(err), 'err')
                }
              }
              setS((x) => ({ ...x, galleria: [...x.galleria, ...nuove] }))
              if (galRef.current) galRef.current.value = ''
            }}
          />
        </div>
        {!s.galleria.length ? (
          <p className="rounded-xl border border-dashed border-white/10 py-8 text-center text-sm text-notte-300">Nessuna foto: carica gli screenshot in gioco delle vostre pattuglie e della caserma.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {s.galleria.map((g, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-white/10">
                <img src={g.url} alt="" className="h-40 w-full object-cover" />
                <div className="flex gap-2 p-2">
                  <input className="input" value={g.didascalia} placeholder="Didascalia" onChange={(e) => setS({ ...s, galleria: s.galleria.map((x, k) => (k === i ? { ...x, didascalia: e.target.value } : x)) })} />
                  <button className="rounded-lg p-2 text-arma-300 hover:bg-arma-600/20" onClick={() => setS({ ...s, galleria: s.galleria.filter((_, k) => k !== i) })} aria-label="Rimuovi">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        <button className="btn-gold" disabled={busy} onClick={() => salva(['galleria'])}>
          <Save className="h-4 w-4" /> Salva galleria
        </button>
      </section>
    </div>
  )
}
