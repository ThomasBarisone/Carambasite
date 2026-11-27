import { useMemo, useState } from 'react'
import {
  AlertTriangle, Award, Ban, KeyRound, PenLine, Plus, Radio, Search, ShieldAlert, Square, Timer, Trash2, UserCheck, UserRound, UserX, Users,
} from 'lucide-react'
import { ColumnChart } from '../../components/Charts'
import { Insegna } from '../../components/Insegna'
import { AreaTitle, Empty, ErrorBox, Field, Loading, Modal, Stat, Tabs, useUi } from '../../components/ui'
import {
  addProvvedimento, deleteAccount, deleteProvvedimento, getProfiles, getProvvedimenti, getSessions, resetPassword, serviceForceStop,
  setAccountStatus, setEditor, updateAccount,
} from '../../lib/api'
import { useApp, useAsync, useAuth } from '../../lib/app'
import { dataBreve, dataOra, durata, generaPassword, inizioSettimana, oreDa, oreDec, oreSettimanali } from '../../lib/format'
import { LIVELLI, type ModificaAccount, type Profile, type Provvedimento, type ServiceSession } from '../../lib/types'
import { NuovoAccountModal, RankSelect } from './accountForms'

function Dettaglio({
  p, sessions, prov, onClose, onChanged,
}: { p: Profile; sessions: ServiceSession[]; prov: Provvedimento[]; onClose: () => void; onChanged: () => void }) {
  const { rankById } = useApp()
  const { perms, order, userId } = useAuth()
  const { toast, confirm } = useUi()
  const r = rankById(p.rank_id)
  const targetOrder = r?.ordine ?? 0
  const puoGestire = perms.creaAccount && targetOrder < order
  const puoProvv = perms.provvedimenti && targetOrder < order
  const [tab, setTab] = useState<'info' | 'turni' | 'provv' | 'gestione'>('info')
  const [edit, setEdit] = useState<ModificaAccount>({ email: p.email, nome: p.nome, cognome: p.cognome, rank_id: p.rank_id, discord: p.discord, telefono: p.telefono })
  const [nuovoProv, setNuovoProv] = useState<{ tipo: 'richiamo' | 'encomio'; motivo: string }>({ tipo: 'richiamo', motivo: '' })
  const [busy, setBusy] = useState(false)
  const mine = sessions.filter((s) => s.user_id === p.id)
  const open = mine.find((s) => !s.ended_at)
  const settimana = oreDa(mine, inizioSettimana())
  const miei = prov.filter((x) => x.user_id === p.id)

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true)
    try {
      await fn()
      toast(ok)
      onChanged()
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} title="Scheda militare" wide>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/15 bg-notte-950">
            {p.foto_url ? <img src={p.foto_url} alt="" className="h-full w-full object-cover" /> : <UserRound className="h-10 w-10 text-notte-400" />}
          </div>
          <Insegna code={r?.insegna ?? 'plain'} size={72} title={r?.nome} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-oro-300">{r?.nome}</div>
          <div className="font-display text-2xl uppercase text-white">
            {p.nome} {p.cognome}
          </div>
          <div className="mt-1 flex flex-wrap gap-2 text-xs">
            <span className="chip bg-white/10 text-notte-100">{p.matricola}</span>
            {p.stato !== 'attivo' && <span className="chip bg-arma-600 text-white">{p.stato}</span>}
            {p.is_editor && <span className="chip bg-oro-500/20 text-oro-300">Editor</span>}
            {open ? <span className="chip bg-emerald-500/15 text-emerald-300">In servizio · {open.unit}</span> : <span className="chip bg-white/5 text-notte-200">Fuori servizio</span>}
          </div>
        </div>
      </div>
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { id: 'info', label: 'Panoramica' },
          { id: 'turni', label: 'Turni' },
          { id: 'provv', label: `Provvedimenti (${miei.length})` },
          ...(puoGestire ? [{ id: 'gestione' as const, label: 'Gestione' }] : []),
        ]}
      />
      <div className="mt-5">
        {tab === 'info' && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 p-3">
                <div className="label">Email</div>
                <div className="truncate text-sm text-white">{p.email}</div>
              </div>
              <div className="rounded-xl border border-white/10 p-3">
                <div className="label">Discord / Telefono</div>
                <div className="truncate text-sm text-white">{p.discord || '—'}</div>
                <div className="text-xs text-notte-300">{p.telefono || '—'}</div>
              </div>
              <div className="rounded-xl border border-white/10 p-3">
                <div className="label">Arruolato il</div>
                <div className="text-sm text-white">{dataBreve(p.arruolato_il)}</div>
              </div>
            </div>
            <div className="rounded-xl border border-white/10 p-4">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-semibold uppercase text-white">Ore per settimana</span>
                <span className="text-sm text-notte-200">
                  Questa settimana: <b className="text-white">{oreDec(settimana)}</b>
                </span>
              </div>
              <ColumnChart data={oreSettimanali(mine, 8)} unit="h" label="Ore di servizio" format={(v) => v.toFixed(1).replace('.', ',')} height={170} />
            </div>
            {p.bio && <p className="rounded-xl bg-white/[0.03] p-3 text-sm text-notte-100">{p.bio}</p>}
          </div>
        )}
        {tab === 'turni' && (
          <div className="table-wrap max-h-[50vh] overflow-y-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Inizio</th>
                  <th>Unità</th>
                  <th>Durata</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {mine.map((s) => (
                  <tr key={s.id}>
                    <td>{dataOra(s.started_at)}</td>
                    <td className="font-display tracking-wider text-white">{s.unit}</td>
                    <td>{s.ended_at ? durata(new Date(s.ended_at).getTime() - new Date(s.started_at).getTime()) : <span className="text-emerald-300">In corso ({durata(Date.now() - new Date(s.started_at).getTime())})</span>}</td>
                    <td className="text-right">
                      {!s.ended_at && perms.forzaServizio && (targetOrder < order || p.id === userId) && (
                        <button
                          className="btn-danger btn-sm"
                          disabled={busy}
                          onClick={async () => {
                            if (await confirm({ title: 'Chiudere il servizio d\'ufficio?', message: `Il turno di ${p.nome} ${p.cognome} verrà chiuso adesso.`, danger: true, confirmLabel: 'Chiudi servizio' }))
                              void run(() => serviceForceStop(s.id), 'Servizio chiuso')
                          }}
                        >
                          <Square className="h-3 w-3" /> Chiudi
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {!mine.length && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-notte-300">
                      Nessun turno nelle ultime settimane.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        {tab === 'provv' && (
          <div className="space-y-4">
            {puoProvv && (
              <div className="rounded-xl border border-white/10 p-4">
                <div className="mb-3 grid grid-cols-2 gap-2">
                  {(['richiamo', 'encomio'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setNuovoProv({ ...nuovoProv, tipo: t })}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold uppercase ${
                        nuovoProv.tipo === t ? (t === 'richiamo' ? 'border-arma-500 bg-arma-600/25 text-white' : 'border-emerald-500 bg-emerald-500/20 text-white') : 'border-white/10 text-notte-100'
                      }`}
                    >
                      {t === 'richiamo' ? <ShieldAlert className="h-4 w-4" /> : <Award className="h-4 w-4" />} {t}
                    </button>
                  ))}
                </div>
                <textarea className="input min-h-20" placeholder="Motivazione" value={nuovoProv.motivo} onChange={(e) => setNuovoProv({ ...nuovoProv, motivo: e.target.value })} />
                <button
                  className="btn-gold mt-3"
                  disabled={busy || !nuovoProv.motivo.trim()}
                  onClick={() =>
                    void run(async () => {
                      await addProvvedimento({ user_id: p.id, autore_id: userId!, tipo: nuovoProv.tipo, motivo: nuovoProv.motivo.trim() })
                      setNuovoProv({ tipo: nuovoProv.tipo, motivo: '' })
                    }, nuovoProv.tipo === 'richiamo' ? 'Richiamo registrato' : 'Encomio registrato')
                  }
                >
                  <Plus className="h-4 w-4" /> Registra {nuovoProv.tipo}
                </button>
              </div>
            )}
            {!perms.provvedimenti && <p className="text-xs text-notte-300">Richiami ed encomi possono essere assegnati dai Marescialli in su.</p>}
            {!miei.length ? (
              <p className="py-4 text-center text-sm text-notte-300">Nessun provvedimento.</p>
            ) : (
              <ul className="space-y-2">
                {miei.map((x) => (
                  <li key={x.id} className={`flex gap-3 rounded-xl border p-3 text-sm ${x.tipo === 'encomio' ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-arma-500/30 bg-arma-600/10'}`}>
                    {x.tipo === 'encomio' ? <Award className="h-5 w-5 shrink-0 text-emerald-300" /> : <ShieldAlert className="h-5 w-5 shrink-0 text-arma-300" />}
                    <div className="flex-1">
                      <div className="font-semibold uppercase text-white">{x.tipo}</div>
                      <div className="text-notte-100">{x.motivo}</div>
                      <div className="text-xs text-notte-300">{dataOra(x.created_at)}</div>
                    </div>
                    {perms.creaAccount && (
                      <button className="self-start rounded-lg p-1.5 text-notte-300 hover:bg-white/10" onClick={() => void run(() => deleteProvvedimento(x.id), 'Provvedimento rimosso')} aria-label="Rimuovi">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {tab === 'gestione' && puoGestire && (
          <div className="space-y-6">
            <div className="space-y-4 rounded-xl border border-white/10 p-4">
              <h3 className="flex items-center gap-2 text-base uppercase">
                <PenLine className="h-4 w-4 text-oro-300" /> Dati e grado
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nome">
                  <input className="input" value={edit.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value })} />
                </Field>
                <Field label="Cognome">
                  <input className="input" value={edit.cognome} onChange={(e) => setEdit({ ...edit, cognome: e.target.value })} />
                </Field>
                <Field label="Email di accesso">
                  <input className="input" value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} />
                </Field>
                <Field label="Discord">
                  <input className="input" value={edit.discord} onChange={(e) => setEdit({ ...edit, discord: e.target.value })} />
                </Field>
              </div>
              <Field label="Grado (promozione / retrocessione)">
                <RankSelect value={edit.rank_id} onChange={(v) => setEdit({ ...edit, rank_id: v })} maxOrder={order} />
              </Field>
              <button className="btn-gold" disabled={busy} onClick={() => void run(() => updateAccount(p.id, edit), 'Militare aggiornato')}>
                Salva modifiche
              </button>
            </div>
            <div className="flex flex-wrap gap-2 rounded-xl border border-white/10 p-4">
              <button
                className="btn-ghost"
                disabled={busy}
                onClick={async () => {
                  const pw = generaPassword()
                  if (await confirm({ title: 'Reimpostare la password?', message: <>La nuova password sarà <b className="font-mono text-white">{pw}</b>. Comunicala al militare.</>, confirmLabel: 'Reimposta' }))
                    void run(async () => {
                      await resetPassword(p.id, pw)
                      void navigator.clipboard?.writeText(pw)
                    }, `Password reimpostata e copiata: ${pw}`)
                }}
              >
                <KeyRound className="h-4 w-4" /> Reimposta password
              </button>
              {perms.generale && (
                <>
                  <button className="btn-ghost" disabled={busy} onClick={() => void run(() => setEditor(p.id, !p.is_editor), p.is_editor ? 'Rimosso dagli Editor' : 'Nominato Editor')}>
                    <PenLine className="h-4 w-4" /> {p.is_editor ? 'Rimuovi Editor' : 'Nomina Editor'}
                  </button>
                  {p.stato === 'attivo' ? (
                    <button
                      className="btn-ghost"
                      disabled={busy}
                      onClick={async () => {
                        if (await confirm({ title: 'Sospendere l\'account?', message: 'Il militare non potrà accedere finché non verrà riattivato.', confirmLabel: 'Sospendi', danger: true }))
                          void run(() => setAccountStatus(p.id, 'sospeso'), 'Account sospeso')
                      }}
                    >
                      <Ban className="h-4 w-4" /> Sospendi
                    </button>
                  ) : (
                    <button className="btn-ghost" disabled={busy} onClick={() => void run(() => setAccountStatus(p.id, 'attivo'), 'Account riattivato')}>
                      <UserCheck className="h-4 w-4" /> Riattiva
                    </button>
                  )}
                  {p.stato !== 'espulso' && (
                    <button
                      className="btn-danger"
                      disabled={busy}
                      onClick={async () => {
                        if (await confirm({ title: 'Espellere il militare?', message: 'Perderà l\'accesso. Il suo storico resta nell\'archivio.', confirmLabel: 'Espelli', danger: true }))
                          void run(() => setAccountStatus(p.id, 'espulso'), 'Militare espulso')
                      }}
                    >
                      <UserX className="h-4 w-4" /> Espelli
                    </button>
                  )}
                  <button
                    className="btn-danger"
                    disabled={busy}
                    onClick={async () => {
                      if (await confirm({ title: 'Cancellare definitivamente l\'account?', message: <>Verranno eliminati account, turni e provvedimenti di <b className="text-white">{p.nome} {p.cognome}</b>. L'operazione non si può annullare.</>, confirmLabel: 'Cancella account', danger: true })) {
                        await run(() => deleteAccount(p.id), 'Account cancellato')
                        onClose()
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" /> Cancella account
                  </button>
                </>
              )}
            </div>
            {!perms.generale && <p className="text-xs text-notte-300">Sospensione, espulsione, cancellazione e nomina degli Editor spettano ai Generali.</p>}
          </div>
        )}
      </div>
    </Modal>
  )
}

export default function Personale() {
  const { rankById, settings } = useApp()
  const { perms } = useAuth()
  const from = useMemo(() => {
    const d = inizioSettimana()
    d.setDate(d.getDate() - 7 * 8)
    return d.toISOString()
  }, [])
  const people = useAsync(getProfiles, [])
  const sess = useAsync(() => getSessions({ from }), [from])
  const prov = useAsync(() => getProvvedimenti(), [])
  const [q, setQ] = useState('')
  const [filtro, setFiltro] = useState<'tutti' | 'servizio' | 'sotto' | 'inattivi'>('tutti')
  const [sel, setSel] = useState<string | null>(null)
  const [nuovo, setNuovo] = useState(false)

  const ws = inizioSettimana()
  const sessions = sess.data ?? []
  const righe = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (people.data ?? [])
      .map((p) => {
        const mine = sessions.filter((x) => x.user_id === p.id)
        return {
          p,
          rank: rankById(p.rank_id),
          ore: oreDa(mine, ws),
          open: mine.find((x) => !x.ended_at),
          richiami: (prov.data ?? []).filter((x) => x.user_id === p.id && x.tipo === 'richiamo').length,
        }
      })
      .filter((r) => !s || `${r.p.nome} ${r.p.cognome} ${r.p.matricola} ${r.rank?.nome}`.toLowerCase().includes(s))
      .filter((r) =>
        filtro === 'servizio' ? !!r.open : filtro === 'sotto' ? r.p.stato === 'attivo' && r.ore < settings.ore_minime : filtro === 'inattivi' ? r.p.stato !== 'attivo' : r.p.stato === 'attivo',
      )
      .sort((a, b) => (b.rank?.ordine ?? 0) - (a.rank?.ordine ?? 0) || a.p.cognome.localeCompare(b.p.cognome))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [people.data, sessions, prov.data, q, filtro, rankById, settings.ore_minime])

  const attivi = (people.data ?? []).filter((p) => p.stato === 'attivo')
  const sotto = attivi.filter((p) => oreDa(sessions.filter((x) => x.user_id === p.id), ws) < settings.ore_minime).length
  const reloadAll = () => {
    void people.reload()
    void sess.reload()
    void prov.reload()
  }
  const selP = people.data?.find((p) => p.id === sel)

  return (
    <div>
      <AreaTitle
        title="Personale"
        subtitle="Controllo dei dipendenti: servizio, ore settimanali e provvedimenti."
        icon={<Users className="h-5 w-5" />}
        actions={
          perms.creaAccount && (
            <button className="btn-primary" onClick={() => setNuovo(true)}>
              <Plus className="h-4 w-4" /> Nuovo account
            </button>
          )
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Effettivi attivi" value={attivi.length} icon={<Users className="h-6 w-6" />} accent="notte" />
        <Stat label="In servizio ora" value={sessions.filter((s) => !s.ended_at).length} icon={<Radio className="h-6 w-6" />} accent="verde" />
        <Stat label={`Sotto le ${settings.ore_minime} h settimanali`} value={sotto} icon={<AlertTriangle className="h-6 w-6" />} accent="arma" />
      </div>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={filtro}
          onChange={setFiltro}
          items={[
            { id: 'tutti', label: 'Attivi' },
            { id: 'servizio', label: 'In servizio' },
            { id: 'sotto', label: 'Sotto il minimo' },
            { id: 'inattivi', label: 'Sospesi / espulsi' },
          ]}
        />
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-notte-300" />
          <input className="input pl-10" placeholder="Cerca militare…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      {people.loading || sess.loading ? (
        <Loading />
      ) : people.error ? (
        <ErrorBox message={people.error} onRetry={reloadAll} />
      ) : !righe.length ? (
        <Empty icon={<Users className="h-10 w-10" />} title="Nessun militare" />
      ) : (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Militare</th>
                <th className="hidden md:table-cell">Livello</th>
                <th>Stato</th>
                <th className="text-right">Ore settimana</th>
                <th className="hidden text-right sm:table-cell">Richiami</th>
              </tr>
            </thead>
            <tbody>
              {righe.map(({ p, rank, ore, open, richiami }) => (
                <tr key={p.id} className="cursor-pointer" onClick={() => setSel(p.id)}>
                  <td>
                    <div className="flex items-center gap-3">
                      <Insegna code={rank?.insegna ?? 'plain'} size={40} />
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-white">
                          {p.nome} {p.cognome}
                          {p.is_editor && <span className="ml-2 rounded bg-oro-500/20 px-1 text-[9px] font-bold uppercase text-oro-300">Editor</span>}
                        </div>
                        <div className="truncate text-xs text-notte-300">
                          {rank?.nome} · {p.matricola}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden text-notte-100 md:table-cell">{LIVELLI.find((l) => l.id === rank?.livello)?.nome}</td>
                  <td>
                    {p.stato !== 'attivo' ? (
                      <span className="chip bg-arma-600/30 text-arma-200">{p.stato}</span>
                    ) : open ? (
                      <span className="chip bg-emerald-500/15 text-emerald-300">{open.unit}</span>
                    ) : (
                      <span className="text-xs text-notte-300">Fuori servizio</span>
                    )}
                  </td>
                  <td className="text-right">
                    <span className={`inline-flex items-center gap-1 font-semibold tabular-nums ${ore >= settings.ore_minime ? 'text-emerald-300' : 'text-arma-300'}`}>
                      <Timer className="h-3.5 w-3.5" /> {oreDec(ore)}
                    </span>
                  </td>
                  <td className="hidden text-right sm:table-cell">{richiami ? <span className="chip bg-arma-600/20 text-arma-300">{richiami}</span> : <span className="text-notte-400">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {selP && <Dettaglio p={selP} sessions={sessions} prov={prov.data ?? []} onClose={() => setSel(null)} onChanged={reloadAll} />}
      <NuovoAccountModal open={nuovo} onClose={() => setNuovo(false)} onCreated={() => reloadAll()} />
    </div>
  )
}
