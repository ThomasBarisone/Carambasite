import { useState } from 'react'
import { FlaskConical, RotateCcw, X } from 'lucide-react'
import { IS_DEMO } from '../lib/db'
import { DEMO_PASSWORD, resetDemo } from '../lib/demo'

const ACCOUNTS = [
  ['Comandante Generale', 'comandante@demo.it'],
  ['Generale', 'generale@demo.it'],
  ['Colonnello (Amministrazione)', 'colonnello@demo.it'],
  ['Ufficiale (Capitano)', 'ufficiale@demo.it'],
  ['Ispettore (Maresciallo)', 'ispettore@demo.it'],
  ['Brigadiere', 'brigadiere@demo.it'],
  ['Carabiniere', 'carabiniere@demo.it'],
  ['Allievo Carabiniere', 'allievo@demo.it'],
]

export function DemoBadge({ side = 'left' }: { side?: 'left' | 'right' }) {
  const [open, setOpen] = useState(false)
  if (!IS_DEMO) return null
  return (
    <div className={`fixed bottom-4 z-[55] max-w-[calc(100vw-2rem)] ${side === 'left' ? 'left-4' : 'right-4'}`}>
      {open ? (
        <div className="card w-80 max-w-full bg-notte-900/95 p-4 text-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-2 font-display uppercase tracking-wider text-oro-300">
              <FlaskConical className="h-4 w-4" /> Modalità anteprima
            </span>
            <button onClick={() => setOpen(false)} className="rounded p-1 text-notte-200 hover:bg-white/10" aria-label="Chiudi">
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-xs text-notte-200">
            Il sito non è ancora collegato a Supabase: i dati restano solo in questo browser. Account di prova (password <b className="text-white">{DEMO_PASSWORD}</b>):
          </p>
          <ul className="mt-3 space-y-1.5">
            {ACCOUNTS.map(([r, e]) => (
              <li key={e} className="flex items-center justify-between gap-2 rounded-lg bg-white/5 px-2.5 py-1.5">
                <span className="text-xs text-notte-100">{r}</span>
                <code className="text-[11px] text-oro-200">{e}</code>
              </li>
            ))}
          </ul>
          <button onClick={resetDemo} className="btn-ghost btn-sm mt-3 w-full">
            <RotateCcw className="h-3.5 w-3.5" /> Ripristina dati di prova
          </button>
        </div>
      ) : (
        <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-full border border-oro-500/40 bg-notte-900/90 px-3.5 py-2 text-xs font-semibold text-oro-200 shadow-xl backdrop-blur hover:border-oro-400">
          <FlaskConical className="h-4 w-4" /> Anteprima · account di prova
        </button>
      )}
    </div>
  )
}
