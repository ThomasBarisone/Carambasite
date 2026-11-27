import { useMemo, useState } from 'react'
import { Check, FileSignature, Gamepad2, MessageSquare, Star, Trash2, UserPlus, UserRound, X } from 'lucide-react'
import { AreaTitle, Empty, ErrorBox, Field, Loading, Modal, Tabs, useUi } from '../../components/ui'
import { addValutazione, deleteCandidatura, getCandidature, getProfiles, getValutazioni, updateCandidatura } from '../../lib/api'
import { useApp, useAsync, useAuth } from '../../lib/app'
import { dataOra, fraTempo } from '../../lib/format'
import type { Candidatura, StatoCandidatura, Valutazione } from '../../lib/types'
import { STATI_CANDIDATURA } from '../public/Bando'
import { NuovoAccountModal } from './accountForms'

function Stelle({ value, onChange, size = 'h-5 w-5' }: { value: number; onChange?: (v: number) => void; size?: string }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)} className={onChange ? 'cursor-pointer' : 'cursor-default'} aria-label={`${n} stelle`}>
          <Star className={`${size} ${n <= value ? 'fill-oro-400 text-oro-400' : 'text-notte-500'}`} />
        </button>
      ))}
    </div>
  )
}

function Risposta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
      <div className="label">{label}</div>
      <div className="whitespace-pre-line text-sm text-white">{children}</div>
    </div>
  )
}

function Dettaglio({ c, vals, onClose, onChanged }: { c: Candidatura; vals: Valutazione[]; onClose: () => void; onChanged: () => void }) {
  const { perms, userId } = useAuth()
  const { rankById } = useApp()
  const { toast, confirm } = useUi()
  const { data: people } = useAsync(getProfiles, [])
  const [voto, setVoto] = useState(0)
  const [nota, setNota] = useState('')
  const [msg, setMsg] = useState(c.messaggio_pubblico)
  const [arruola, setArruola] = useState(false)
  const [busy, setBusy] = useState(false)
  const mine = vals.filter((v) => v.candidatura_id === c.id)
  const media = mine.filter((v) => v.voto).reduce((a, v, _, arr) => a + (v.voto ?? 0) / arr.length, 0)
  const autore = (id: string | null) => {
    const p = people?.find((x) => x.id === id)
    return p ? `${rankById(p.rank_id)?.abbr ?? ''} ${p.nome} ${p.cognome}` : '—'
  }
  const stato = async (s: StatoCandidatura) => {
    setBusy(true)
    try {
      await updateCandidatura(c.id, { stato: s, messaggio_pubblico: msg })
      toast(`Candidatura: ${STATI_CANDIDATURA[s].label}`)
      onChanged()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    } finally {
      setBusy(false)
    }
  }
  const valuta = async () => {
    if (!voto && !nota.trim()) return
    try {
      await addValutazione({ candidatura_id: c.id, autore_id: userId!, voto: voto || null, nota: nota.trim() })
      setVoto(0)
      setNota('')
      onChanged()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Candidatura ${c.codice}`}
      wide
      footer={
        <>
          {perms.generale && (
            <button
              className="btn-danger mr-auto"
              onClick={async () => {
                if (await confirm({ title: 'Eliminare la candidatura?', message: 'Verrà rimossa definitivamente con le valutazioni.', danger: true, confirmLabel: 'Elimina' })) {
                  await deleteCandidatura(c.id).catch((e) => toast(String(e.message ?? e), 'err'))
                  onChanged()
                  onClose()
                }
              }}
            >
              <Trash2 className="h-4 w-4" /> Elimina
            </button>
          )}
          {perms.creaAccount && c.stato === 'accettata' && !c.account_id && (
            <button className="btn-gold" onClick={() => setArruola(true)}>
              <UserPlus className="h-4 w-4" /> Arruola
            </button>
          )}
          <button className="btn-ghost" onClick={onClose}>
            Chiudi
          </button>
        </>
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h3 className="text-2xl uppercase">
          {c.ic_nome} {c.ic_cognome}
        </h3>
        <span className={`chip ${STATI_CANDIDATURA[c.stato].cls}`}>{STATI_CANDIDATURA[c.stato].label}</span>
        {c.account_id && <span className="chip bg-emerald-500/15 text-emerald-300">Arruolato</span>}
        <span className="text-xs text-notte-300">Inviata {dataOra(c.created_at)}</span>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <div>
            <h4 className="mb-2 flex items-center gap-2 text-sm uppercase text-oro-300">
              <Gamepad2 className="h-4 w-4" /> OOC
            </h4>
            <div className="grid gap-2 sm:grid-cols-4">
              <Risposta label="Nome">{c.ooc_nome}</Risposta>
              <Risposta label="Età">{c.ooc_eta}</Risposta>
              <Risposta label="Maturità">{c.ooc_maturita}/10</Risposta>
              <Risposta label="Discord">{c.discord}</Risposta>
            </div>
          </div>
          <div>
            <h4 className="mb-2 flex items-center gap-2 text-sm uppercase text-oro-300">
              <UserRound className="h-4 w-4" /> IC
            </h4>
            <div className="grid gap-2 sm:grid-cols-3">
              <Risposta label="Nome e cognome">
                {c.ic_nome} {c.ic_cognome}
              </Risposta>
              <Risposta label="Età">{c.ic_eta}</Risposta>
              <Risposta label="Laurea">{c.ic_laurea || '—'}</Risposta>
              <Risposta label="Fedina penale">
                <span className={c.ic_fedina === 'pulita' ? 'text-emerald-300' : 'text-arma-300'}>{c.ic_fedina === 'pulita' ? 'Pulita' : 'Non pulita'}</span>
              </Risposta>
              <Risposta label="Porto d'armi">{c.ic_porto_armi ? 'Sì' : 'No'}</Risposta>
            </div>
            <div className="mt-2 space-y-2">
              <Risposta label="Perché vuole entrare nell'Arma">{c.ic_perche}</Risposta>
              <Risposta label="Si descrive">{c.ic_descrizione}</Risposta>
              <Risposta label="Perché sceglierlo">{c.ic_perche_noi}</Risposta>
            </div>
          </div>
        </div>
        <div className="space-y-5">
          <div className="rounded-xl border border-white/10 p-4">
            <div className="mb-3 text-sm font-semibold uppercase text-white">Esito</div>
            <Field label="Messaggio per il candidato" hint="Lo vede chi controlla lo stato della pratica">
              <textarea className="input min-h-16" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Es. Sarai contattato su Discord per il colloquio." />
            </Field>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button className="btn-ghost btn-sm" disabled={busy} onClick={() => stato('in_valutazione')}>
                In valutazione
              </button>
              <button className="btn-ghost btn-sm" disabled={busy} onClick={() => stato('colloquio')}>
                Colloquio
              </button>
              {perms.decidiCandidature ? (
                <>
                  <button className="btn btn-sm bg-emerald-600 text-white hover:bg-emerald-500" disabled={busy} onClick={() => stato('accettata')}>
                    <Check className="h-3.5 w-3.5" /> Accetta
                  </button>
                  <button className="btn-danger btn-sm" disabled={busy} onClick={() => stato('respinta')}>
                    <X className="h-3.5 w-3.5" /> Respingi
                  </button>
                </>
              ) : (
                <p className="col-span-2 text-xs text-notte-300">L'esito finale lo decidono Ufficiali e Generali.</p>
              )}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold uppercase text-white">Valutazioni</span>
              {media > 0 && (
                <span className="flex items-center gap-2 text-sm text-notte-100">
                  <Stelle value={Math.round(media)} size="h-4 w-4" /> {media.toFixed(1)}
                </span>
              )}
            </div>
            <ul className="mb-4 max-h-56 space-y-2 overflow-y-auto">
              {mine.map((v) => (
                <li key={v.id} className="rounded-lg bg-white/[0.03] p-2.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-oro-200">{autore(v.autore_id)}</span>
                    {v.voto && <Stelle value={v.voto} size="h-3.5 w-3.5" />}
                  </div>
                  {v.nota && <p className="mt-1 text-notte-100">{v.nota}</p>}
                  <div className="mt-1 text-[11px] text-notte-400">{fraTempo(v.created_at)}</div>
                </li>
              ))}
              {!mine.length && <li className="text-sm text-notte-300">Nessuna valutazione ancora.</li>}
            </ul>
            <Stelle value={voto} onChange={setVoto} />
            <textarea className="input mt-2 min-h-16" placeholder="Nota (facoltativa)" value={nota} onChange={(e) => setNota(e.target.value)} />
            <button className="btn-gold btn-sm mt-2" onClick={valuta} disabled={!voto && !nota.trim()}>
              <MessageSquare className="h-3.5 w-3.5" /> Aggiungi valutazione
            </button>
          </div>
        </div>
      </div>
      <NuovoAccountModal
        open={arruola}
        onClose={() => setArruola(false)}
        title={`Arruola ${c.ic_nome} ${c.ic_cognome}`}
        preset={{ nome: c.ic_nome, cognome: c.ic_cognome, discord: c.discord, rank_id: 'allievo-carabiniere' }}
        onCreated={async (id) => {
          await updateCandidatura(c.id, { account_id: id }).catch(() => undefined)
          onChanged()
        }}
      />
    </Modal>
  )
}

export default function Candidature() {
  const { data, loading, error, reload } = useAsync(getCandidature, [])
  const vals = useAsync(getValutazioni, [])
  const [tab, setTab] = useState<'attive' | StatoCandidatura>('attive')
  const [sel, setSel] = useState<string | null>(null)
  const list = useMemo(
    () => (data ?? []).filter((c) => (tab === 'attive' ? ['in_attesa', 'in_valutazione', 'colloquio'].includes(c.stato) : c.stato === tab)),
    [data, tab],
  )
  const count = (s: StatoCandidatura | 'attive') => (data ?? []).filter((c) => (s === 'attive' ? ['in_attesa', 'in_valutazione', 'colloquio'].includes(c.stato) : c.stato === s)).length
  const selC = data?.find((c) => c.id === sel)
  const reloadAll = () => {
    void reload()
    void vals.reload()
  }

  return (
    <div>
      <AreaTitle title="Candidature" subtitle="Le candidature inviate dal bando pubblico. Valuta, fissa il colloquio e arruola." icon={<FileSignature className="h-5 w-5" />} />
      <div className="mb-5">
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { id: 'attive', label: `Da gestire (${count('attive')})` },
            { id: 'accettata', label: `Accettate (${count('accettata')})` },
            { id: 'respinta', label: `Respinte (${count('respinta')})` },
          ]}
        />
      </div>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : !list.length ? (
        <Empty icon={<FileSignature className="h-10 w-10" />} title="Nessuna candidatura" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => {
            const vs = (vals.data ?? []).filter((v) => v.candidatura_id === c.id && v.voto)
            const media = vs.length ? vs.reduce((a, v) => a + (v.voto ?? 0), 0) / vs.length : 0
            return (
              <button key={c.id} onClick={() => setSel(c.id)} className="card card-hover p-5 text-left">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs text-oro-300">{c.codice}</div>
                    <div className="mt-1 text-lg font-semibold text-white">
                      {c.ic_nome} {c.ic_cognome}
                    </div>
                  </div>
                  <span className={`chip ${STATI_CANDIDATURA[c.stato].cls}`}>{STATI_CANDIDATURA[c.stato].label}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-notte-200">
                  <span>IC {c.ic_eta} anni</span>
                  <span>OOC {c.ooc_eta} anni</span>
                  <span>Maturità {c.ooc_maturita}/10</span>
                  <span className={c.ic_fedina === 'pulita' ? 'text-emerald-300' : 'text-arma-300'}>Fedina {c.ic_fedina === 'pulita' ? 'pulita' : 'non pulita'}</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-notte-300">
                  <span>{fraTempo(c.created_at)}</span>
                  {media > 0 && <Stelle value={Math.round(media)} size="h-3.5 w-3.5" />}
                </div>
              </button>
            )
          })}
        </div>
      )}
      {selC && <Dettaglio c={selC} vals={vals.data ?? []} onClose={() => setSel(null)} onChanged={reloadAll} />}
    </div>
  )
}
