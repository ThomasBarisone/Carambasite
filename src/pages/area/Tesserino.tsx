import { useEffect, useRef, useState } from 'react'
import { Award, Camera, IdCard, KeyRound, Save, ShieldAlert, UserRound } from 'lucide-react'
import { Insegna } from '../../components/Insegna'
import { AreaTitle, Field, useUi } from '../../components/ui'
import { getProvvedimenti, updateMyProfile, uploadImage } from '../../lib/api'
import { useAsync, useAuth } from '../../lib/app'
import { db } from '../../lib/db'
import { dataBreve } from '../../lib/format'
import type { Profile, Rank } from '../../lib/types'

export function Tessera({ profile, rank }: { profile: Profile; rank?: Rank }) {
  // motivo decorativo stile codice, deterministico sulla matricola
  const seed = [...profile.matricola].reduce((a, c) => a + c.charCodeAt(0), 0)
  const cells = Array.from({ length: 49 }, (_, i) => ((seed * (i + 7) * 2654435761) >>> 0) % 3 === 0)
  return (
    <div className="relative aspect-[1.586] w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#14264f] via-notte-900 to-[#070f22] p-5 shadow-2xl shadow-black/50">
      <div className="tricolore absolute inset-x-0 top-0 h-1.5" />
      <img src="/img/carabinieri-logo-light.png" alt="" className="pointer-events-none absolute -bottom-8 -right-6 h-48 opacity-[0.07]" />
      <div className="flex items-start justify-between">
        <div>
          <div className="font-serif text-[10px] tracking-[0.25em] text-oro-300 uppercase">Arma dei Carabinieri</div>
          <div className="font-display text-xs uppercase tracking-[0.2em] text-white/80">Tessera di riconoscimento</div>
        </div>
        <div className="flex items-center gap-1.5">
          <img src="/img/carabinieri-logo-light.png" alt="" className="h-8" />
          <img src="/img/rsrp-logo.png" alt="" className="h-8" />
        </div>
      </div>
      <div className="mt-4 flex gap-4">
        <div className="grid h-24 w-20 shrink-0 place-items-center overflow-hidden rounded-lg border border-white/20 bg-notte-950">
          {profile.foto_url ? <img src={profile.foto_url} alt="" className="h-full w-full object-cover" /> : <UserRound className="h-10 w-10 text-notte-400" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] uppercase tracking-wider text-notte-300">Cognome e nome</div>
          <div className="truncate font-display text-xl uppercase leading-tight text-white">
            {profile.cognome} {profile.nome}
          </div>
          <div className="mt-1.5 text-[10px] uppercase tracking-wider text-notte-300">Grado</div>
          <div className="truncate text-sm font-semibold text-oro-200">{rank?.nome}</div>
          <div className="mt-1.5 flex gap-4">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-notte-300">Matricola</div>
              <div className="font-mono text-sm text-white">{profile.matricola}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-notte-300">Dal</div>
              <div className="font-mono text-sm text-white">{dataBreve(profile.arruolato_il)}</div>
            </div>
          </div>
        </div>
        <div className="hidden shrink-0 flex-col items-center justify-between sm:flex">
          <Insegna code={rank?.insegna ?? 'plain'} size={70} />
        </div>
      </div>
      <div className="absolute bottom-4 left-5 grid grid-cols-7 gap-[2px] opacity-70">
        {cells.map((on, i) => (
          <span key={i} className={`h-1.5 w-1.5 ${on ? 'bg-white' : 'bg-white/10'}`} />
        ))}
      </div>
      <div className="absolute bottom-4 right-5 font-serif text-[10px] tracking-[0.25em] text-white/50 uppercase">Nei Secoli Fedele</div>
    </div>
  )
}

export default function Tesserino() {
  const { profile, rank, refresh, userId } = useAuth()
  const { toast } = useUi()
  const [f, setF] = useState({ discord: '', telefono: '', foto_url: '', bio: '' })
  const [saving, setSaving] = useState(false)
  const [pw, setPw] = useState({ a: '', b: '' })
  const [pwBusy, setPwBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const prov = useAsync(() => getProvvedimenti(userId!), [userId])

  useEffect(() => {
    if (profile) setF({ discord: profile.discord, telefono: profile.telefono, foto_url: profile.foto_url, bio: profile.bio })
  }, [profile])

  if (!profile) return null

  const save = async () => {
    setSaving(true)
    try {
      await updateMyProfile(f)
      await refresh()
      toast('Profilo aggiornato')
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    } finally {
      setSaving(false)
    }
  }
  const foto = async (file?: File) => {
    if (!file) return
    try {
      const url = await uploadImage(file, `profili/${profile.id}`)
      setF((x) => ({ ...x, foto_url: url }))
      await updateMyProfile({ ...f, foto_url: url })
      await refresh()
      toast('Foto aggiornata')
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    }
  }
  const cambiaPw = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pw.a.length < 6) return toast('La password deve avere almeno 6 caratteri', 'err')
    if (pw.a !== pw.b) return toast('Le due password non coincidono', 'err')
    setPwBusy(true)
    try {
      await db.changePassword(pw.a)
      setPw({ a: '', b: '' })
      toast('Password cambiata')
    } catch (e2) {
      toast(e2 instanceof Error ? e2.message : String(e2), 'err')
    } finally {
      setPwBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <AreaTitle title="Tesserino" subtitle="Il tuo documento di servizio e i dati del profilo." icon={<IdCard className="h-5 w-5" />} />
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-4">
          <Tessera profile={{ ...profile, foto_url: f.foto_url }} rank={rank} />
          <button className="btn-ghost" onClick={() => fileRef.current?.click()}>
            <Camera className="h-4 w-4" /> Cambia foto
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => foto(e.target.files?.[0])} />
          <div className="card p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg uppercase">
              <Award className="h-5 w-5 text-oro-300" /> Encomi e richiami
            </h2>
            {!prov.data?.length ? (
              <p className="text-sm text-notte-300">Nessun provvedimento a tuo carico.</p>
            ) : (
              <ul className="space-y-2">
                {prov.data.map((p) => (
                  <li key={p.id} className={`flex gap-3 rounded-xl border p-3 text-sm ${p.tipo === 'encomio' ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-arma-500/30 bg-arma-600/10'}`}>
                    {p.tipo === 'encomio' ? <Award className="h-5 w-5 shrink-0 text-emerald-300" /> : <ShieldAlert className="h-5 w-5 shrink-0 text-arma-300" />}
                    <div>
                      <div className="font-semibold uppercase text-white">{p.tipo}</div>
                      <div className="text-notte-100">{p.motivo}</div>
                      <div className="text-xs text-notte-300">{dataBreve(p.created_at)}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="space-y-6">
          <div className="card space-y-4 p-5 sm:p-6">
            <h2 className="text-lg uppercase">Dati di contatto</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email di servizio" hint="La modifica un Ufficiale">
                <input className="input" value={profile.email} disabled />
              </Field>
              <Field label="Discord">
                <input className="input" value={f.discord} onChange={(e) => setF({ ...f, discord: e.target.value })} maxLength={60} />
              </Field>
              <Field label="Telefono (IC)">
                <input className="input" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} maxLength={30} />
              </Field>
            </div>
            <Field label="Note / presentazione">
              <textarea className="input min-h-24" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} maxLength={500} />
            </Field>
            <button className="btn-gold" onClick={save} disabled={saving}>
              <Save className="h-4 w-4" /> {saving ? 'Salvataggio…' : 'Salva profilo'}
            </button>
          </div>
          <form onSubmit={cambiaPw} className="card space-y-4 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg uppercase">
              <KeyRound className="h-5 w-5 text-oro-300" /> Cambia password
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nuova password">
                <input type="password" className="input" value={pw.a} onChange={(e) => setPw({ ...pw, a: e.target.value })} autoComplete="new-password" minLength={6} required />
              </Field>
              <Field label="Ripeti password">
                <input type="password" className="input" value={pw.b} onChange={(e) => setPw({ ...pw, b: e.target.value })} autoComplete="new-password" minLength={6} required />
              </Field>
            </div>
            <button className="btn-ghost" disabled={pwBusy}>
              Aggiorna password
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
