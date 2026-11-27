import { useEffect, useState } from 'react'
import { Check, ClipboardCopy, KeyRound, RefreshCw } from 'lucide-react'
import { Insegna } from '../../components/Insegna'
import { Field, Modal, useUi } from '../../components/ui'
import { createAccount } from '../../lib/api'
import { useApp, useAuth } from '../../lib/app'
import { generaPassword, slugify } from '../../lib/format'
import { LIVELLI, type NuovoAccount } from '../../lib/types'

export function RankSelect({ value, onChange, maxOrder }: { value: string; onChange: (v: string) => void; maxOrder: number }) {
  const { ranks, rankById } = useApp()
  const r = rankById(value)
  return (
    <div className="flex items-center gap-3">
      <Insegna code={r?.insegna ?? 'plain'} size={48} />
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {LIVELLI.map((l) => {
          const rs = ranks.filter((x) => x.livello === l.id && x.ordine < maxOrder)
          if (!rs.length) return null
          return (
            <optgroup key={l.id} label={l.nome}>
              {rs.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.nome}
                </option>
              ))}
            </optgroup>
          )
        })}
      </select>
    </div>
  )
}

export function suggerisciEmail(nome: string, cognome: string) {
  const n = slugify(nome).replace(/-/g, '')
  const c = slugify(cognome).replace(/-/g, '')
  return n && c ? `${n[0]}.${c}@arma-rsrp.it` : ''
}

export function NuovoAccountModal({
  open, onClose, onCreated, preset, title = 'Nuovo account',
}: { open: boolean; onClose: () => void; onCreated: (id: string, email: string) => void; preset?: Partial<NuovoAccount>; title?: string }) {
  const { ranks } = useApp()
  const { order } = useAuth()
  const { toast } = useUi()
  const base = (): NuovoAccount => ({
    email: '', password: generaPassword(), nome: '', cognome: '', rank_id: ranks.find((r) => r.ordine < order)?.id ?? 'allievo-carabiniere', discord: '', telefono: '', ...preset,
  })
  const [f, setF] = useState<NuovoAccount>(base)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<{ email: string; password: string } | null>(null)
  const [emailTouched, setEmailTouched] = useState(false)

  useEffect(() => {
    if (open) {
      const b = base()
      setF({ ...b, email: b.email || suggerisciEmail(b.nome, b.cognome) })
      setDone(null)
      setEmailTouched(!!preset?.email)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const set = <K extends keyof NuovoAccount>(k: K, v: NuovoAccount[K]) =>
    setF((x) => {
      const n = { ...x, [k]: v }
      if ((k === 'nome' || k === 'cognome') && !emailTouched) n.email = suggerisciEmail(n.nome, n.cognome)
      return n
    })

  const crea = async () => {
    if (!f.nome.trim() || !f.cognome.trim()) return toast('Inserisci nome e cognome', 'err')
    setBusy(true)
    try {
      const id = await createAccount(f)
      setDone({ email: f.email.trim().toLowerCase(), password: f.password })
      onCreated(id, f.email)
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={done ? 'Account creato' : title}
      footer={
        done ? (
          <button className="btn-gold" onClick={onClose}>
            Fatto
          </button>
        ) : (
          <>
            <button className="btn-ghost" onClick={onClose}>
              Annulla
            </button>
            <button className="btn-gold" onClick={crea} disabled={busy}>
              {busy ? 'Creazione…' : 'Crea account'}
            </button>
          </>
        )
      }
    >
      {done ? (
        <div className="space-y-4 text-sm">
          <div className="flex items-center gap-2 text-emerald-300">
            <Check className="h-5 w-5" /> L'account è attivo. Consegna queste credenziali al militare (in privato):
          </div>
          <div className="space-y-2 rounded-xl border border-oro-500/30 bg-oro-500/10 p-4 font-mono">
            <div>
              <span className="text-notte-200">Email:</span> <b className="text-white">{done.email}</b>
            </div>
            <div>
              <span className="text-notte-200">Password:</span> <b className="text-white">{done.password}</b>
            </div>
          </div>
          <button
            className="btn-ghost"
            onClick={() => {
              void navigator.clipboard?.writeText(`Area Riservata Carabinieri RSRP\nEmail: ${done.email}\nPassword: ${done.password}\nCambia la password dal Tesserino al primo accesso.`)
              toast('Credenziali copiate')
            }}
          >
            <ClipboardCopy className="h-4 w-4" /> Copia credenziali
          </button>
          <p className="text-xs text-notte-300">Il militare potrà cambiare la password dal proprio Tesserino.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome *">
              <input className="input" value={f.nome} onChange={(e) => set('nome', e.target.value)} />
            </Field>
            <Field label="Cognome *">
              <input className="input" value={f.cognome} onChange={(e) => set('cognome', e.target.value)} />
            </Field>
          </div>
          <Field label="Grado">
            <RankSelect value={f.rank_id} onChange={(v) => set('rank_id', v)} maxOrder={order} />
          </Field>
          <Field label="Email di accesso *" hint="Può essere inventata: non serve che esista davvero.">
            <input
              className="input"
              type="email"
              value={f.email}
              onChange={(e) => {
                setEmailTouched(true)
                set('email', e.target.value)
              }}
            />
          </Field>
          <Field label="Password iniziale *">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-notte-300" />
                <input className="input pl-9 font-mono" value={f.password} onChange={(e) => set('password', e.target.value)} minLength={6} />
              </div>
              <button type="button" className="btn-ghost" onClick={() => set('password', generaPassword())} title="Genera nuova password">
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Discord">
              <input className="input" value={f.discord} onChange={(e) => set('discord', e.target.value)} />
            </Field>
            <Field label="Telefono (IC)">
              <input className="input" value={f.telefono} onChange={(e) => set('telefono', e.target.value)} />
            </Field>
          </div>
        </div>
      )}
    </Modal>
  )
}
