import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, KeyRound, LogIn, Mail, ShieldAlert } from 'lucide-react'
import { ScieTricolori } from '../../components/Brand'
import { Spinner } from '../../components/ui'
import { useAuth } from '../../lib/app'
import { IS_DEMO } from '../../lib/db'
import { DEMO_PASSWORD } from '../../lib/demo'

export default function Login() {
  const { userId, loading, signIn } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!loading && userId) return <Navigate to="/area-riservata" replace />

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    setBusy(true)
    try {
      await signIn(email, password)
      nav('/area-riservata', { replace: true })
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : String(e2))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-28">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b1a3b] to-notte-950" />
      <ScieTricolori className="absolute inset-0 h-full w-full opacity-60" />
      <div className="relative w-full max-w-md animate-fade-up">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src="/img/carabinieri-logo-light.png" alt="" className="h-24 drop-shadow-2xl" />
          <div className="mt-4 font-serif text-xs tracking-[0.35em] text-oro-300 uppercase">Accesso riservato al personale</div>
          <h1 className="mt-1 text-4xl uppercase">Area Riservata</h1>
        </div>
        <form onSubmit={submit} className="card relative overflow-hidden p-6 sm:p-8">
          <div className="tricolore absolute inset-x-0 top-0 h-1" />
          <div className="space-y-4">
            <label className="block">
              <span className="label">Email di servizio</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-notte-300" />
                <input className="input pl-10" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="nome.cognome@rsrp.it" />
              </div>
            </label>
            <label className="block">
              <span className="label">Password</span>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-notte-300" />
                <input className="input px-10" type={show ? 'text' : 'password'} autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-notte-300 hover:text-white" aria-label={show ? 'Nascondi password' : 'Mostra password'}>
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>
            {err && (
              <div className="flex items-center gap-2 rounded-xl border border-arma-500/40 bg-arma-600/15 px-3 py-2.5 text-sm text-arma-100" role="alert">
                <ShieldAlert className="h-4 w-4 shrink-0" /> {err}
              </div>
            )}
            <button className="btn-primary w-full py-3 text-base" disabled={busy}>
              {busy ? <Spinner className="h-4 w-4 text-white" /> : <LogIn className="h-4 w-4" />} Accedi
            </button>
          </div>
          <p className="mt-5 text-center text-xs text-notte-300">Gli account vengono creati dal Comando. Password dimenticata? Contatta un Ufficiale.</p>
          {IS_DEMO && (
            <p className="mt-3 rounded-lg bg-oro-500/10 px-3 py-2 text-center text-xs text-oro-200">
              Anteprima: prova con <b>comandante@demo.it</b> / <b>{DEMO_PASSWORD}</b>
            </p>
          )}
        </form>
      </div>
    </section>
  )
}
