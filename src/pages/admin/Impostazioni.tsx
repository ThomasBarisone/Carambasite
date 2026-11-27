import { useEffect, useState } from 'react'
import { BellRing, Save, Settings } from 'lucide-react'
import { AreaTitle, Field, useUi } from '../../components/ui'
import { getDiscordWebhook, saveDiscordWebhook, saveSetting } from '../../lib/api'
import { useApp } from '../../lib/app'
import { IS_DEMO } from '../../lib/db'

export default function Impostazioni() {
  const { settings, reloadSettings } = useApp()
  const { toast } = useUi()
  const [s, setS] = useState(settings)
  const [hook, setHook] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => setS(settings), [settings])
  useEffect(() => {
    void getDiscordWebhook().then(setHook).catch(() => undefined)
  }, [])

  const salva = async () => {
    setBusy(true)
    try {
      await saveSetting('bando_aperto', s.bando_aperto)
      await saveSetting('ore_minime', Number(s.ore_minime) || 0)
      await saveSetting('numero_emergenza', s.numero_emergenza)
      await saveSetting('discord_url', s.discord_url.trim())
      await saveDiscordWebhook(hook.trim())
      await reloadSettings()
      toast('Impostazioni salvate')
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <AreaTitle title="Impostazioni" subtitle="Bando, monte ore, contatti e notifiche." icon={<Settings className="h-5 w-5" />} />
      <section className="card space-y-5 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 p-4">
          <div>
            <div className="font-semibold text-white">Bando di arruolamento</div>
            <div className="text-sm text-notte-200">{s.bando_aperto ? 'Aperto: il modulo di candidatura è attivo.' : 'Chiuso: il modulo è bloccato.'}</div>
          </div>
          <button
            role="switch"
            aria-checked={s.bando_aperto}
            onClick={() => setS({ ...s, bando_aperto: !s.bando_aperto })}
            className={`relative h-8 w-14 shrink-0 rounded-full transition ${s.bando_aperto ? 'bg-emerald-500' : 'bg-notte-600'}`}
          >
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${s.bando_aperto ? 'left-7' : 'left-1'}`} />
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ore minime settimanali" hint="Sotto questa soglia il militare appare in rosso">
            <input type="number" min={0} step={0.5} className="input" value={s.ore_minime} onChange={(e) => setS({ ...s, ore_minime: Number(e.target.value) })} />
          </Field>
          <Field label="Numero di emergenza (IC)">
            <input className="input" value={s.numero_emergenza} onChange={(e) => setS({ ...s, numero_emergenza: e.target.value })} />
          </Field>
        </div>
        <Field label="Link invito Discord" hint="Compare nel footer del sito">
          <input className="input" value={s.discord_url} onChange={(e) => setS({ ...s, discord_url: e.target.value })} placeholder="https://discord.gg/…" />
        </Field>
      </section>
      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg uppercase">
          <BellRing className="h-5 w-5 text-oro-300" /> Notifiche Discord
        </h2>
        <p className="text-sm text-notte-200">
          Incolla l'URL di un webhook di un canale Discord (Impostazioni canale → Integrazioni → Webhook). Ad ogni nuova candidatura o prenotazione arriverà un messaggio. È visibile solo a chi accede all'Amministrazione (dal Colonnello in su).
        </p>
        <Field label="URL webhook">
          <input className="input font-mono text-xs" value={hook} onChange={(e) => setHook(e.target.value)} placeholder="https://discord.com/api/webhooks/…" />
        </Field>
        {IS_DEMO && <p className="text-xs text-oro-200">In anteprima le notifiche non vengono inviate.</p>}
      </section>
      <button className="btn-gold" onClick={salva} disabled={busy}>
        <Save className="h-4 w-4" /> {busy ? 'Salvataggio…' : 'Salva impostazioni'}
      </button>
    </div>
  )
}
