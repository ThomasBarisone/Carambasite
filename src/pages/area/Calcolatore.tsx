import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calculator, ClipboardCopy, RotateCcw, ScrollText } from 'lucide-react'
import { AreaTitle, ErrorBox, Loading, useUi } from '../../components/ui'
import { getListino } from '../../lib/api'
import { useAsync } from '../../lib/app'
import { euro } from '../../lib/format'
import type { ReatoVerbale } from '../../lib/types'
import { ReatiPicker, Riepilogo, toReato, totali } from './reati'

export default function Calcolatore() {
  const { data, loading, error, reload } = useAsync(getListino, [])
  const [reati, setReati] = useState<ReatoVerbale[]>([])
  const { toast } = useUi()
  const nav = useNavigate()
  const listino = data ?? []

  const copia = () => {
    const t = totali(reati)
    const txt = [
      'RIEPILOGO SANZIONI — Carabinieri RSRP',
      ...reati.map((r) => `• ${r.articolo} ${r.rubrica}${r.qty > 1 ? ` (x${r.qty})` : ''}`),
      `Multa: ${euro(t.multa)} · Reclusione: ${t.mesi} mesi${t.punti ? ` · Punti: -${t.punti}` : ''}`,
    ].join('\n')
    void navigator.clipboard?.writeText(txt)
    toast('Riepilogo copiato negli appunti')
  }

  return (
    <div>
      <AreaTitle
        title="Calcolatore sanzioni"
        subtitle="Seleziona i reati contestati: multe, mesi di reclusione e punti si sommano in automatico."
        icon={<Calculator className="h-5 w-5" />}
        actions={
          <>
            <button className="btn-ghost" onClick={() => setReati([])} disabled={!reati.length}>
              <RotateCcw className="h-4 w-4" /> Azzera
            </button>
            <button className="btn-ghost" onClick={copia} disabled={!reati.length}>
              <ClipboardCopy className="h-4 w-4" /> Copia
            </button>
            <button className="btn-primary" onClick={() => nav('/area-riservata/verbali', { state: { reati } })} disabled={!reati.length}>
              <ScrollText className="h-4 w-4" /> Crea verbale
            </button>
          </>
        }
      />
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="card p-4 sm:p-5">
            <ReatiPicker
              listino={listino}
              selected={reati.map((r) => r.id)}
              onAdd={(i) => {
                const idx = reati.findIndex((r) => r.id === i.id)
                if (idx >= 0) setReati(reati.map((r, k) => (k === idx ? { ...r, qty: r.qty + 1 } : r)))
                else setReati([...reati, toReato(i)])
              }}
            />
          </div>
          <div className="card h-fit p-4 sm:p-5 lg:sticky lg:top-24">
            <h2 className="mb-3 text-lg uppercase">Riepilogo</h2>
            <Riepilogo reati={reati} setReati={setReati} listino={listino} />
          </div>
        </div>
      )}
    </div>
  )
}
