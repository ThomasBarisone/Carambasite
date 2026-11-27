/** Importo in euro con il punto delle migliaia anche a 4 cifre (es. 8.000 €). */
export const euro = (n: number | null | undefined) => {
  if (n === null || n === undefined) return '—'
  const neg = n < 0
  const int = Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${neg ? '-' : ''}${int} €`
}

export const mesi = (n: number | null | undefined) => (!n ? '—' : n === 1 ? '1 mese' : `${n} mesi`)

export function dataBreve(iso: string | null | undefined) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  return d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function dataOra(iso: string | null | undefined) {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function ora(iso: string | null | undefined) {
  if (!iso) return '—'
  return new Date(iso).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
}

export function durata(ms: number) {
  if (ms < 0) ms = 0
  const totMin = Math.floor(ms / 60000)
  const h = Math.floor(totMin / 60)
  const m = totMin % 60
  if (h === 0) return `${m} min`
  return `${h} h ${m.toString().padStart(2, '0')} min`
}

export function timer(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
}

export const oreDec = (h: number) => `${h.toFixed(1).replace('.', ',')} h`

export function fraTempo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.round(diff / 60000)
  if (min < 1) return 'adesso'
  if (min < 60) return `${min} min fa`
  const h = Math.round(min / 60)
  if (h < 24) return `${h} ${h === 1 ? 'ora' : 'ore'} fa`
  const g = Math.round(h / 24)
  if (g < 30) return `${g} ${g === 1 ? 'giorno' : 'giorni'} fa`
  return dataBreve(iso)
}

export const bytes = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)

export function generaPassword(len = 10) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'
  let s = ''
  const arr = new Uint32Array(len)
  crypto.getRandomValues(arr)
  for (let i = 0; i < len; i++) s += chars[arr[i] % chars.length]
  return s
}

export function slugify(s: string) {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
}

/** Ore di servizio di ogni sessione che ricadono dopo `from` (fino ad adesso). */
export function oreDa(sessions: { started_at: string; ended_at: string | null }[], from: Date, to: Date = new Date()) {
  const f = from.getTime()
  const t = to.getTime()
  let ms = 0
  for (const s of sessions) {
    const st = new Date(s.started_at).getTime()
    const en = s.ended_at ? new Date(s.ended_at).getTime() : Date.now()
    const a = Math.max(st, f)
    const b = Math.min(en, t)
    if (b > a) ms += b - a
  }
  return ms / 3600000
}

/** Lunedì 00:00 della settimana di `d` (ora locale). */
export function inizioSettimana(d = new Date()): Date {
  const x = new Date(d)
  const day = (x.getDay() + 6) % 7
  x.setHours(0, 0, 0, 0)
  x.setDate(x.getDate() - day)
  return x
}

/** Ultime `n` settimane (dalla più vecchia alla corrente) con ore totali delle sessioni. */
export function oreSettimanali(sessions: { started_at: string; ended_at: string | null }[], n = 8) {
  const cur = inizioSettimana()
  const out: { label: string; hint: string; value: number }[] = []
  for (let i = n - 1; i >= 0; i--) {
    const from = new Date(cur)
    from.setDate(from.getDate() - i * 7)
    const to = new Date(from)
    to.setDate(to.getDate() + 7)
    const label = from.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' })
    const end = new Date(to.getTime() - 86400000).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' })
    out.push({ label, hint: `Settimana ${label} – ${end}`, value: oreDa(sessions, from, to) })
  }
  return out
}
