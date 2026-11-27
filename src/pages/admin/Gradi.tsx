import { useState } from 'react'
import { ChevronsUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { Insegna, INSEGNE } from '../../components/Insegna'
import { AreaTitle, Field, Modal, useUi } from '../../components/ui'
import { deleteRank, saveRank } from '../../lib/api'
import { useApp, useAuth } from '../../lib/app'
import { slugify } from '../../lib/format'
import { LIVELLI, type Livello, type Rank } from '../../lib/types'

export default function Gradi() {
  const { ranks, reloadRanks } = useApp()
  const { perms } = useAuth()
  const struttura = perms.generale // solo i Generali aggiungono/eliminano gradi o ne cambiano livello e ordine
  const { toast, confirm } = useUi()
  const [f, setF] = useState<(Rank & { isNew: boolean }) | null>(null)

  const save = async () => {
    if (!f) return
    if (!f.nome.trim()) return toast('Inserisci il nome', 'err')
    try {
      const { isNew, ...r } = f
      await saveRank({ ...r, id: isNew ? slugify(r.nome) : r.id }, isNew)
      await reloadRanks()
      toast('Grado salvato')
      setF(null)
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }

  return (
    <div>
      <AreaTitle
        title="Gradi"
        subtitle="Nome, livello di accesso, ordine gerarchico e insegna di ogni grado."
        icon={<ChevronsUp className="h-5 w-5" />}
        actions={
          struttura && <button className="btn-primary" onClick={() => setF({ id: '', nome: '', abbr: '', livello: 1, ordine: Math.max(0, ...ranks.map((r) => r.ordine)) + 1, insegna: 'plain', isNew: true })}>
            <Plus className="h-4 w-4" /> Nuovo grado
          </button>
        }
      />
      <div className="mb-6 rounded-xl border border-oro-500/25 bg-oro-500/5 p-4 text-sm text-oro-100">
        Il <b>livello</b> decide cosa vede il militare nell'area riservata: 1 Carabinieri (base; il tesserino da Carabiniere in su) · 2 Brigadieri (+ Comando: personale, candidature, prenotazioni, ricercati) · 3 Ispettori (+ richiami ed encomi) · 4 Ufficiali (+ account, contenuti, documenti; il grado più alto degli Ufficiali anche Amministrazione) · 5 Generali (tutto, compresi sospensioni, Editor e struttura dei gradi). L'<b>ordine</b> stabilisce chi è superiore a chi: nessuno può modificare un grado pari o superiore al proprio.
        {!struttura && <> Livello e ordine dei gradi, e l'aggiunta o l'eliminazione di un grado, li cambiano solo i Generali.</>}
      </div>
      <div className="space-y-6">
        {LIVELLI.map((l) => (
          <div key={l.id}>
            <h2 className="mb-3 text-sm uppercase tracking-[0.2em] text-oro-300">
              Livello {l.id} — {l.nome}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ranks
                .filter((r) => r.livello === l.id)
                .map((r) => (
                  <div key={r.id} className="card flex items-center gap-3 p-3">
                    <Insegna code={r.insegna} size={56} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-white">{r.nome}</div>
                      <div className="text-xs text-notte-300">
                        {r.abbr} · ordine {r.ordine}
                      </div>
                    </div>
                    <button className="rounded-lg p-2 text-notte-200 hover:bg-white/10" onClick={() => setF({ ...r, isNew: false })} aria-label="Modifica">
                      <Pencil className="h-4 w-4" />
                    </button>
                    {struttura && <button
                      className="rounded-lg p-2 text-notte-300 hover:bg-arma-600/20 hover:text-arma-300"
                      onClick={async () => {
                        if (await confirm({ title: `Eliminare "${r.nome}"?`, message: 'Si può eliminare solo un grado che nessun militare ha.', danger: true, confirmLabel: 'Elimina' })) {
                          try {
                            await deleteRank(r.id)
                            await reloadRanks()
                          } catch (e) {
                            toast(e instanceof Error ? e.message : String(e), 'err')
                          }
                        }
                      }}
                      aria-label="Elimina"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
      <Modal
        open={!!f}
        onClose={() => setF(null)}
        title={f?.isNew ? 'Nuovo grado' : 'Modifica grado'}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setF(null)}>
              Annulla
            </button>
            <button className="btn-gold" onClick={save}>
              Salva
            </button>
          </>
        }
      >
        {f && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
              <Field label="Nome">
                <input className="input" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} />
              </Field>
              <Field label="Abbreviazione">
                <input className="input" value={f.abbr} onChange={(e) => setF({ ...f, abbr: e.target.value })} />
              </Field>
              <Field label="Livello di accesso">
                <select className="input" disabled={!struttura} value={f.livello} onChange={(e) => setF({ ...f, livello: Number(e.target.value) as Livello })}>
                  {LIVELLI.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.id} — {l.nome}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Ordine">
                <input type="number" className="input" disabled={!struttura} value={f.ordine} onChange={(e) => setF({ ...f, ordine: Number(e.target.value) })} />
              </Field>
            </div>
            <div>
              <span className="label">Insegna</span>
              <div className="grid max-h-72 grid-cols-4 gap-2 overflow-y-auto rounded-xl border border-white/10 p-2 sm:grid-cols-6">
                {INSEGNE.map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => setF({ ...f, insegna: i.id })}
                    title={i.nome}
                    className={`flex flex-col items-center gap-1 rounded-lg border p-2 ${f.insegna === i.id ? 'border-oro-400 bg-oro-500/10' : 'border-transparent hover:border-white/20'}`}
                  >
                    <Insegna code={i.id} size={56} />
                    <span className="text-center text-[9px] leading-tight text-notte-200">{i.nome}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
