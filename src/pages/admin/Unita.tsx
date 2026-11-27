import { useState } from 'react'
import { Plus, Radio, Trash2 } from 'lucide-react'
import { AreaTitle, ErrorBox, Loading, useUi } from '../../components/ui'
import { addUnit, deleteUnit, getUnits, updateUnit } from '../../lib/api'
import { useAsync } from '../../lib/app'

export default function Unita() {
  const { data, loading, error, reload } = useAsync(getUnits, [])
  const { toast, confirm } = useUi()
  const [nome, setNome] = useState('PMZ ')

  const aggiungi = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nome.trim()) return
    try {
      await addUnit(nome.trim().toUpperCase(), (Math.max(0, ...(data ?? []).map((u) => u.ordine)) || 0) + 10)
      setNome('PMZ ')
      void reload()
      toast('Unità aggiunta')
    } catch (err) {
      toast(err instanceof Error ? err.message : String(err), 'err')
    }
  }

  return (
    <div>
      <AreaTitle title="Canali di servizio" subtitle="I canali che i militari scelgono quando prendono servizio: COMANDO per il desk in caserma, PMZ per le pattuglie." icon={<Radio className="h-5 w-5" />} />
      <form onSubmit={aggiungi} className="card mb-6 flex flex-col gap-3 p-4 sm:flex-row">
        <input className="input font-display text-lg tracking-wider" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Es. PMZ 27" aria-label="Nome unità" />
        <button className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> Aggiungi unità
        </button>
      </form>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(data ?? []).map((u) => (
            <div key={u.id} className={`card flex items-center gap-3 p-4 ${u.attiva ? '' : 'opacity-50'}`}>
              <Radio className={`h-5 w-5 ${u.attiva ? 'text-emerald-400' : 'text-notte-400'}`} />
              <span className="flex-1 font-display text-xl tracking-wider text-white">{u.nome}</span>
              <label className="flex items-center gap-1.5 text-xs text-notte-200" title="Attiva">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[#c9a227]"
                  checked={u.attiva}
                  onChange={async (e) => {
                    await updateUnit(u.id, { attiva: e.target.checked }).catch((err) => toast(String(err.message ?? err), 'err'))
                    void reload()
                  }}
                />
                Attiva
              </label>
              <button
                className="rounded-lg p-2 text-notte-300 hover:bg-arma-600/20 hover:text-arma-300"
                onClick={async () => {
                  if (await confirm({ title: `Eliminare ${u.nome}?`, message: 'Lo storico dei turni resta invariato.', danger: true, confirmLabel: 'Elimina' })) {
                    await deleteUnit(u.id).catch((err) => toast(String(err.message ?? err), 'err'))
                    void reload()
                  }
                }}
                aria-label="Elimina"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
