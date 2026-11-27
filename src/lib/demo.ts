// MODALITÀ DEMO: simula il database nel browser (localStorage) con le stesse regole
// di permesso del database Supabase. Serve per vedere e provare il sito prima di
// collegarlo a Supabase. Nessun dato lascia il browser.
import type { Adapter, Query } from './db'
import { RANKS_SEED, UNITS_SEED, SETTINGS_SEED, COMUNICATI_SEED } from '../data/seed'
import { SEZIONI_FORMAZIONE, SEZIONI_RISERVATE } from '../data/contenuti'
import { LISTINI_SEED } from '../data/listini'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>
interface DemoAuth {
  id: string
  email: string
  password: string
}
interface DemoDB {
  version: number
  tables: Record<string, Row[]>
  auth: DemoAuth[]
  seq: { matricola: number; verbale: number }
}

const DB_KEY = 'rsrp_demo_db_v4'
const SESSION_KEY = 'rsrp_demo_session'
const FILES_KEY = 'rsrp_demo_files'
export const DEMO_PASSWORD = 'demo1234'

const CONTENT_SETTING_KEYS = ['hero_titolo', 'hero_sottotitolo', 'hero_motto', 'hero_immagine', 'chi_siamo', 'reparti', 'galleria', 'bando_testo']
const AUDITED: Record<string, string> = {
  listino_items: 'Listino',
  sections: 'Sezione',
  documents: 'Documento',
  settings: 'Impostazione',
  ranks: 'Grado',
  units: 'Unità',
  ricercati: 'Ricercato',
  provvedimenti: 'Provvedimento',
  comunicati: 'Comunicato',
}

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

function code(prefix: string) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return `${prefix}-${s}`
}

const now = () => new Date().toISOString()

export function weekStart(d = new Date()): Date {
  // Lunedì 00:00 (ora locale del browser)
  const x = new Date(d)
  const day = (x.getDay() + 6) % 7
  x.setHours(0, 0, 0, 0)
  x.setDate(x.getDate() - day)
  return x
}

// ---------------------------------------------------------------- seed

function seed(): DemoDB {
  const t: Record<string, Row[]> = {}
  t.ranks = RANKS_SEED.map((r) => ({ ...r }))
  t.units = UNITS_SEED.map((nome, i) => ({ id: uuid(), nome, ordine: (i + 1) * 10, attiva: true }))
  t.settings = Object.entries(SETTINGS_SEED).map(([key, value]) => ({ key, value, updated_at: now() }))
  t.secret_settings = [{ key: 'discord_webhook', value: '' }]
  t.sections = [...SEZIONI_FORMAZIONE, ...SEZIONI_RISERVATE].map((s) => ({ ...s, id: uuid(), updated_at: now(), updated_by: null }))
  t.listino_items = LISTINI_SEED.map((l) => ({ ...l, id: uuid() }))
  t.comunicati = COMUNICATI_SEED.map((c) => ({ ...c, id: uuid(), autore_id: null }))
  t.documents = []
  t.audit_log = []
  t.valutazioni = []

  const people: [string, string, string, string][] = [
    ['comandante@demo.it', 'Marco', 'Valerio', 'comandante-generale'],
    ['generale@demo.it', 'Giulia', 'Ferraro', 'generale-brigata'],
    ['colonnello@demo.it', 'Stefano', 'Moretti', 'colonnello'],
    ['ufficiale@demo.it', 'Alessandro', 'Conti', 'capitano'],
    ['', 'Francesca', 'Galli', 'tenente'],
    ['ispettore@demo.it', 'Roberto', 'Marino', 'maresciallo'],
    ['', 'Davide', 'Greco', 'luogotenente'],
    ['brigadiere@demo.it', 'Sara', 'Lombardi', 'brigadiere'],
    ['', 'Matteo', 'Ricci', 'vice-brigadiere'],
    ['carabiniere@demo.it', 'Luca', 'Romano', 'carabiniere'],
    ['', 'Elena', 'Colombo', 'appuntato'],
    ['', 'Simone', 'Bruno', 'carabiniere-scelto'],
    ['allievo@demo.it', 'Chiara', 'De Luca', 'allievo-carabiniere'],
  ]
  const auth: DemoAuth[] = []
  let matricola = 1001
  t.profiles = people.map(([email, nome, cognome, rank_id], i) => {
    const id = uuid()
    const mail = email || `${nome[0].toLowerCase()}.${cognome.toLowerCase().replace(/\s/g, '')}@rsrp.it`
    auth.push({ id, email: mail, password: DEMO_PASSWORD })
    return {
      id,
      email: mail,
      nome,
      cognome,
      rank_id,
      matricola: `CC-${matricola++}`,
      discord: `${nome.toLowerCase()}_${cognome.toLowerCase().replace(/\s/g, '')}`,
      telefono: `3${(20 + i).toString()}${(1000000 + i * 7919).toString().slice(0, 7)}`,
      foto_url: '',
      bio: '',
      stato: 'attivo',
      is_editor: false,
      arruolato_il: new Date(Date.now() - (90 - i * 6) * 86400000).toISOString().slice(0, 10),
      created_at: now(),
      _prova: true,
    }
  })

  // turni di servizio delle ultime 6 settimane (pseudo-casuali ma stabili)
  let s = 7
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  t.service_sessions = []
  const units = UNITS_SEED.filter((u) => u.startsWith('PMZ'))
  for (const p of t.profiles) {
    for (let d = 42; d >= 1; d--) {
      if (rnd() < 0.45) {
        const start = new Date(Date.now() - d * 86400000)
        start.setHours(14 + Math.floor(rnd() * 6), Math.floor(rnd() * 60), 0, 0)
        const dur = (0.8 + rnd() * 2.6) * 3600000
        t.service_sessions.push({
          id: uuid(),
          user_id: p.id,
          unit: units[Math.floor(rnd() * units.length)],
          started_at: start.toISOString(),
          ended_at: new Date(start.getTime() + dur).toISOString(),
          chiuso_da: p.id,
        })
      }
    }
  }
  // due militari in servizio adesso
  for (const [i, idx] of [5, 9].entries()) {
    t.service_sessions.push({
      id: uuid(),
      user_id: t.profiles[idx].id,
      unit: units[i],
      started_at: new Date(Date.now() - (40 + i * 25) * 60000).toISOString(),
      ended_at: null,
      chiuso_da: null,
    })
  }

  t.candidature = [
    {
      id: uuid(), codice: 'RSRP-K7M2QA', stato: 'in_attesa', messaggio_pubblico: '',
      ooc_nome: 'Giorgio', ooc_eta: 21, ooc_maturita: 8, discord: 'giorgio_rp',
      ic_nome: 'Giorgio', ic_cognome: 'Fontana', ic_eta: 26, ic_laurea: 'Laurea in Giurisprudenza', ic_fedina: 'pulita', ic_porto_armi: true,
      ic_perche: "Ho sempre desiderato servire lo Stato e proteggere i cittadini di Roma Sovrana.",
      ic_descrizione: 'Sono una persona calma, precisa e determinata. Lavoro bene in squadra.',
      ic_perche_noi: 'Ho esperienza di roleplay serio e rispetto sempre le regole del server.',
      account_id: null, created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: uuid(), codice: 'RSRP-P4X9TB', stato: 'colloquio', messaggio_pubblico: 'Sarai contattato su Discord per fissare il colloquio.',
      ooc_nome: 'Federica', ooc_eta: 19, ooc_maturita: 7, discord: 'fede.rp',
      ic_nome: 'Federica', ic_cognome: 'Moretti', ic_eta: 23, ic_laurea: 'Diploma di maturità scientifica', ic_fedina: 'pulita', ic_porto_armi: false,
      ic_perche: "Voglio fare la differenza nella mia città.", ic_descrizione: 'Solare, empatica, attenta ai dettagli.',
      ic_perche_noi: 'Sono costante e disponibile tutte le sere.',
      account_id: null, created_at: new Date(Date.now() - 3 * 86400000).toISOString(), updated_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
  ]
  t.prenotazioni = [
    {
      id: uuid(), codice: 'PR-H3N8WE', tipo: 'Rilascio o rinnovo attestato', attestato: 'Attestato HACCP', nome_ic: 'Tony Esposito', discord: 'tony_pizzeria',
      telefono: '3331234567', data_preferita: new Date(Date.now() + 86400000).toISOString().slice(0, 10), ora_preferita: '21:00',
      messaggio: 'Devo aprire la pizzeria in centro.', stato: 'nuova', assegnata_a: null, note_interne: '', created_at: new Date(Date.now() - 5 * 3600000).toISOString(),
    },
    {
      id: uuid(), codice: 'PR-Q2D7LS', tipo: 'Denuncia / Querela', attestato: '', nome_ic: 'Laura Pellegrini', discord: 'laura.p',
      telefono: '', data_preferita: new Date().toISOString().slice(0, 10), ora_preferita: '22:30',
      messaggio: 'Furto della mia auto davanti al centro commerciale.', stato: 'confermata', assegnata_a: t.profiles[6].id, note_interne: 'Appuntamento confermato su Discord.', created_at: new Date(Date.now() - 26 * 3600000).toISOString(),
    },
  ]
  t.provvedimenti = [
    { id: uuid(), user_id: t.profiles[8].id, autore_id: t.profiles[4].id, tipo: 'encomio', motivo: 'Ottima gestione di un inseguimento ad alto rischio.', created_at: new Date(Date.now() - 4 * 86400000).toISOString() },
    { id: uuid(), user_id: t.profiles[10].id, autore_id: t.profiles[4].id, tipo: 'richiamo', motivo: 'Servizio lasciato aperto a fine turno.', created_at: new Date(Date.now() - 2 * 86400000).toISOString() },
  ]
  // Nessun ricercato di prova: la lista la compilano Ispettori, Ufficiali e Generali
  t.ricercati = []
  t.verbali = [
    {
      id: uuid(), numero: 'VB-2026-0001', autore_id: t.profiles[8].id, data: new Date(Date.now() - 86400000).toISOString().slice(0, 10), luogo: 'Via del Corso',
      soggetto_nome: 'Franco', soggetto_cognome: 'Rizzo', soggetto_nascita: '12/03/1995', colleghi: 'App. Elena Colombo',
      reati: [
        { id: '', articolo: 'Art. 186 bis c.d.s.', rubrica: 'Guida in stato di ebbrezza', importo: 5000, mesi: 2, punti: 10, qty: 1 },
        { id: '', articolo: 'Art. 337 c.p.', rubrica: 'Resistenza a un pubblico ufficiale', importo: 8000, mesi: 15, punti: 0, qty: 1 },
      ],
      multa_totale: 13000, mesi_totali: 17, punti_totali: 10, sequestri: 'Veicolo sequestrato', descrizione: 'Fermato durante un posto di controllo, il soggetto ha opposto resistenza.', created_at: now(),
    },
  ]
  return { version: 1, tables: t, auth, seq: { matricola, verbale: 2 } }
}

// ---------------------------------------------------------------- adapter

export function createDemoAdapter(): Adapter {
  let data: DemoDB
  try {
    const raw = localStorage.getItem(DB_KEY)
    data = raw ? (JSON.parse(raw) as DemoDB) : seed()
  } catch {
    data = seed()
  }
  const files = new Map<string, string>()
  try {
    const raw = localStorage.getItem(FILES_KEY)
    if (raw) for (const [k, v] of Object.entries(JSON.parse(raw) as Record<string, string>)) files.set(k, v)
  } catch {
    /* ignora */
  }
  let session: string | null = null
  try {
    session = localStorage.getItem(SESSION_KEY)
  } catch {
    session = null
  }
  const listeners = new Set<(uid: string | null) => void>()

  const save = () => {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(data))
    } catch {
      /* spazio esaurito: i dati restano solo in memoria */
    }
  }
  const saveFiles = () => {
    try {
      localStorage.setItem(FILES_KEY, JSON.stringify(Object.fromEntries(files)))
    } catch {
      /* file troppo grandi per il browser: restano in memoria fino al ricaricamento */
    }
  }
  save()

  const T = (name: string) => (data.tables[name] ??= [])
  const me = () => (session ? T('profiles').find((p) => p.id === session) : undefined)
  const rankOf = (rankId: string) => T('ranks').find((r) => r.id === rankId)
  const level = () => {
    const p = me()
    if (!p || p.stato !== 'attivo') return 0
    return rankOf(p.rank_id)?.livello ?? 0
  }
  const myOrder = () => {
    const p = me()
    if (!p || p.stato !== 'attivo') return 0
    return rankOf(p.rank_id)?.ordine ?? 0
  }
  const orderOf = (uid: string) => {
    const p = T('profiles').find((x) => x.id === uid)
    return p ? rankOf(p.rank_id)?.ordine ?? 0 : 0
  }
  const isEditor = () => !!me()?.is_editor && me()?.stato === 'attivo'
  const canEdit = () => level() >= 4 || isEditor()
  // Amministrazione: dal grado più alto degli Ufficiali in su (come is_admin() nel database)
  const isAdmin = () => {
    const l = level()
    if (l >= 5) return true
    const top = Math.max(0, ...T('ranks').filter((r) => r.livello === 4).map((r) => r.ordine))
    return l === 4 && top > 0 && myOrder() >= top
  }
  const myName = () => {
    const p = me()
    return p ? `${rankOf(p.rank_id)?.abbr ?? ''} ${p.nome} ${p.cognome}` : 'Sistema'
  }
  const log = (azione: string, dettagli: string) => {
    T('audit_log').push({ id: uuid(), autore_id: session, autore_nome: myName(), azione, dettagli, created_at: now() })
  }
  const deny = (msg = 'Permesso negato: il tuo grado non consente questa operazione'): never => {
    throw new Error(msg)
  }
  const nameOf = (uid: string) => {
    const p = T('profiles').find((x) => x.id === uid)
    return p ? `${p.nome} ${p.cognome}` : '?'
  }

  const canRead = (table: string, r: Row): boolean => {
    const l = level()
    switch (table) {
      case 'units': return l >= 1
      case 'profiles': return l >= 1 || r.id === session
      case 'service_sessions': return r.user_id === session || l >= 2
      case 'sections': return r.area !== 'riservata' || l >= r.livello_min
      case 'documents': return r.pubblico || l >= 1
      case 'candidature':
      case 'valutazioni':
      case 'prenotazioni': return l >= 2
      case 'provvedimenti': return r.user_id === session || l >= 2
      case 'comunicati': return r.pubblico || l >= 1
      case 'verbali': return l >= 1
      case 'secret_settings':
      case 'audit_log': return isAdmin()
      default: return true
    }
  }

  const checkWrite = (table: string, op: 'insert' | 'update' | 'delete', r: Row, old?: Row) => {
    const l = level()
    const ok = (() => {
      switch (table) {
        case 'ranks':
          if (!isAdmin()) return false
          if (l < 5 && (op !== 'update' || old?.livello !== r.livello || old?.ordine !== r.ordine || old?.id !== r.id))
            deny('Solo i Generali possono aggiungere o eliminare gradi o cambiarne livello e ordine')
          return true
        case 'units':
        case 'secret_settings': return isAdmin()
        case 'sections':
          if (op === 'update') {
            if (old && (old.slug !== r.slug || old.area !== r.area || old.livello_min !== r.livello_min) && !isAdmin())
              deny("Solo l'Amministrazione può cambiare indirizzo o visibilità di una sezione")
            return canEdit()
          }
          return isAdmin()
        case 'listino_items':
        case 'documents': return canEdit()
        case 'candidature':
          if (op === 'delete') return l >= 5
          if (op === 'update') {
            if (old && old.stato !== r.stato && ['accettata', 'respinta'].includes(r.stato) && l < 4)
              deny('Solo Ufficiali e Generali possono accettare o respingere una candidatura')
            return l >= 2
          }
          return false
        case 'valutazioni':
          if (op === 'insert') return l >= 2 && r.autore_id === session
          return r.autore_id === session || l >= 5
        case 'prenotazioni':
          if (op === 'update') return l >= 2
          if (op === 'delete') return l >= 4
          return false
        case 'provvedimenti':
          if (op === 'insert') return l >= 3 && r.autore_id === session && orderOf(r.user_id) < myOrder()
          return l >= 4
        case 'comunicati':
          if (op === 'insert') return canEdit() || (l >= 2 && !r.pubblico && r.autore_id === session)
          if (op === 'update') return canEdit() || (old?.autore_id === session && !r.pubblico)
          return canEdit() || r.autore_id === session
        case 'verbali':
          if (op === 'insert') return l >= 1 && r.autore_id === session
          if (op === 'update') return old?.autore_id === session || l >= 3
          return l >= 4
        case 'ricercati': return l >= 2
        case 'settings': return isAdmin() || (canEdit() && CONTENT_SETTING_KEYS.includes(r.key))
        default: return false
      }
    })()
    if (!ok) deny()
  }

  const audit = (table: string, op: string, r: Row) => {
    const label = AUDITED[table]
    if (!label || !session) return
    let nome = r.titolo ?? r.rubrica ?? r.nome ?? r.key ?? r.motivo ?? ''
    if (table === 'ricercati') nome = `${r.nome} ${r.cognome}`
    if (table === 'provvedimenti') nome = `${String(r.tipo).toUpperCase()} a ${nameOf(r.user_id)}: ${r.motivo}`
    log(`${label} — ${op === 'insert' ? 'aggiunto' : op === 'update' ? 'modificato' : 'eliminato'}`, String(nome).slice(0, 300))
  }

  const defaults = (table: string): Row => {
    const base: Row = { id: uuid(), created_at: now() }
    switch (table) {
      case 'sections': return { ...base, icona: 'file-text', area: 'riservata', livello_min: 1, contenuto: '', ordine: 0, updated_at: now(), updated_by: session }
      case 'verbali': {
        const n = data.seq.verbale++
        return { ...base, numero: `VB-${new Date().getFullYear()}-${String(n).padStart(4, '0')}`, data: now().slice(0, 10), reati: [], multa_totale: 0, mesi_totali: 0, punti_totali: 0 }
      }
      case 'units': return { ...base, attiva: true, ordine: 0 }
      case 'comunicati': return { ...base, pubblico: true, in_evidenza: false }
      case 'ricercati': return { ...base, stato: 'ricercato', pericolosita: 'media', alias: '', foto_url: '', reati: '', note: '', taglia: null }
      case 'listino_items': return { ...base, categoria: '', articolo: '', descrizione: '', note: '', importo: null, mesi: null, punti: null, accessoria: '', ordine: 0 }
      default: return base
    }
  }

  const applyQuery = (rows: Row[], q: Query = {}) => {
    let out = rows
    for (const [k, v] of Object.entries(q.eq ?? {})) out = out.filter((r) => r[k] === v)
    for (const [k, v] of Object.entries(q.neq ?? {})) out = out.filter((r) => r[k] !== v)
    for (const [k, v] of Object.entries(q.gte ?? {})) out = out.filter((r) => r[k] !== null && r[k] >= (v as never))
    for (const k of q.isNull ?? []) out = out.filter((r) => r[k] === null || r[k] === undefined)
    if (q.order?.length) {
      out = [...out].sort((a, b) => {
        for (const o of q.order!) {
          const av = a[o.col]
          const bv = b[o.col]
          if (av === bv) continue
          const c = av === null || av === undefined ? 1 : bv === null || bv === undefined ? -1 : av < bv ? -1 : 1
          return o.asc === false ? -c : c
        }
        return 0
      })
    }
    if (q.limit) out = out.slice(0, q.limit)
    return out
  }

  const clone = <X>(x: X): X => JSON.parse(JSON.stringify(x))
  const emit = () => listeners.forEach((cb) => cb(session))

  const hoursSince = (from: Date, userId?: string) => {
    const f = from.getTime()
    let ms = 0
    for (const s of T('service_sessions')) {
      if (userId && s.user_id !== userId) continue
      const end = s.ended_at ? new Date(s.ended_at).getTime() : Date.now()
      if (end <= f) continue
      ms += end - Math.max(new Date(s.started_at).getTime(), f)
    }
    return ms / 3600000
  }

  const requireTarget = (id: string) => {
    if (orderOf(id) >= myOrder()) deny('Non puoi modificare un militare di grado uguale o superiore al tuo')
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rpcs: Record<string, (a: any) => unknown> = {
    create_account(a) {
      if (level() < 4) deny('Solo Ufficiali e Generali possono creare account')
      const rank = rankOf(a.p_rank_id)
      if (!rank) deny('Grado non valido')
      if (rank!.ordine >= myOrder()) deny('Puoi assegnare solo gradi inferiori al tuo')
      const email = String(a.p_email).trim().toLowerCase()
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) deny('Email non valida')
      if (String(a.p_password ?? '').length < 6) deny('La password deve avere almeno 6 caratteri')
      if (data.auth.some((u) => u.email === email)) deny('Esiste già un account con questa email')
      const id = uuid()
      data.auth.push({ id, email, password: a.p_password })
      T('profiles').push({
        id, email, nome: a.p_nome.trim(), cognome: a.p_cognome.trim(), rank_id: a.p_rank_id, matricola: `CC-${data.seq.matricola++}`,
        discord: a.p_discord ?? '', telefono: a.p_telefono ?? '', foto_url: '', bio: '', stato: 'attivo', is_editor: false,
        arruolato_il: now().slice(0, 10), created_at: now(),
      })
      log('Account creato', `${rank!.nome} ${a.p_nome} ${a.p_cognome} (${email})`)
      return id
    },
    update_account(a) {
      if (level() < 4) deny()
      const p = T('profiles').find((x) => x.id === a.p_id) ?? deny('Account non trovato')
      const oldOrder = orderOf(a.p_id)
      requireTarget(a.p_id)
      const rank = rankOf(a.p_rank_id) ?? deny('Grado non valido')
      if (rank.ordine >= myOrder()) deny('Puoi assegnare solo gradi inferiori al tuo')
      const email = String(a.p_email).trim().toLowerCase()
      if (email !== p.email) {
        if (data.auth.some((u) => u.email === email && u.id !== p.id)) deny('Email già in uso')
        const au = data.auth.find((u) => u.id === p.id)
        if (au) au.email = email
      }
      const oldRank = p.rank_id
      Object.assign(p, { email, nome: a.p_nome.trim(), cognome: a.p_cognome.trim(), rank_id: a.p_rank_id, discord: a.p_discord ?? '', telefono: a.p_telefono ?? '' })
      if (oldRank !== a.p_rank_id)
        log(rank.ordine > oldOrder ? 'Promozione' : 'Retrocessione', `${p.nome} ${p.cognome}: ${rankOf(oldRank)?.nome} → ${rank.nome}`)
      else log('Account modificato', `${p.nome} ${p.cognome}`)
    },
    set_account_status(a) {
      if (level() < 5) deny('Solo i Generali possono sospendere o espellere')
      requireTarget(a.p_id)
      const p = T('profiles').find((x) => x.id === a.p_id)
      if (!p) return
      p.stato = a.p_stato
      if (a.p_stato !== 'attivo')
        for (const s of T('service_sessions')) if (s.user_id === a.p_id && !s.ended_at) Object.assign(s, { ended_at: now(), chiuso_da: session })
      log(a.p_stato === 'attivo' ? 'Account riattivato' : a.p_stato === 'sospeso' ? 'Account sospeso' : 'Militare espulso', `${p.nome} ${p.cognome}`)
    },
    delete_account(a) {
      if (level() < 5) deny('Solo i Generali possono cancellare account')
      if (a.p_id === session) deny('Non puoi cancellare il tuo account')
      requireTarget(a.p_id)
      const p = T('profiles').find((x) => x.id === a.p_id)
      data.tables.profiles = T('profiles').filter((x) => x.id !== a.p_id)
      data.tables.service_sessions = T('service_sessions').filter((x) => x.user_id !== a.p_id)
      data.tables.provvedimenti = T('provvedimenti').filter((x) => x.user_id !== a.p_id)
      data.auth = data.auth.filter((u) => u.id !== a.p_id)
      log('Account cancellato', p ? `${p.nome} ${p.cognome} (${p.email})` : a.p_id)
    },
    reset_password(a) {
      if (level() < 4) deny()
      requireTarget(a.p_id)
      if (String(a.p_password ?? '').length < 6) deny('La password deve avere almeno 6 caratteri')
      const au = data.auth.find((u) => u.id === a.p_id)
      if (au) au.password = a.p_password
      log('Password reimpostata', nameOf(a.p_id))
    },
    set_editor(a) {
      if (level() < 5) deny('Solo i Generali possono nominare gli Editor')
      const p = T('profiles').find((x) => x.id === a.p_id)
      if (p) p.is_editor = !!a.p_value
      log(a.p_value ? 'Nominato Editor' : 'Rimosso da Editor', nameOf(a.p_id))
    },
    update_my_profile(a) {
      const p = me() ?? deny('Non autenticato')
      Object.assign(p, { discord: a.p_discord ?? '', telefono: a.p_telefono ?? '', foto_url: a.p_foto_url ?? '', bio: String(a.p_bio ?? '').slice(0, 500) })
    },
    service_start(a) {
      if (level() < 1) deny('Account non attivo')
      if (!T('units').some((u) => u.nome === a.p_unit && u.attiva)) deny('Unità non valida')
      if (T('service_sessions').some((s) => s.user_id === session && !s.ended_at)) deny('Sei già in servizio')
      const row = { id: uuid(), user_id: session, unit: a.p_unit, started_at: now(), ended_at: null, chiuso_da: null }
      T('service_sessions').push(row)
      return row
    },
    service_stop() {
      for (const s of T('service_sessions')) if (s.user_id === session && !s.ended_at) Object.assign(s, { ended_at: now(), chiuso_da: session })
    },
    service_force_stop(a) {
      if (level() < 3) deny('Solo dagli Ispettori in su')
      const s = T('service_sessions').find((x) => x.id === a.p_session && !x.ended_at) ?? deny('Servizio non trovato o già chiuso')
      if (s.user_id !== session && orderOf(s.user_id) >= myOrder()) deny('Non puoi chiudere il servizio di un superiore')
      Object.assign(s, { ended_at: now(), chiuso_da: session })
      log("Servizio chiuso d'ufficio", nameOf(s.user_id))
    },
    dashboard_stats() {
      const l = level()
      if (l < 1) deny('Account non attivo')
      const attivi = new Set(T('profiles').filter((p) => p.stato === 'attivo').map((p) => p.id))
      const ws = weekStart()
      return {
        in_servizio: T('service_sessions').filter((s) => !s.ended_at && attivi.has(s.user_id)).length,
        effettivi: attivi.size,
        ore_settimana: hoursSince(ws),
        mie_ore: hoursSince(ws, session!),
        candidature_nuove: l >= 2 ? T('candidature').filter((c) => c.stato === 'in_attesa').length : 0,
        prenotazioni_nuove: l >= 2 ? T('prenotazioni').filter((p) => p.stato === 'nuova').length : 0,
      }
    },
    on_duty_now() {
      if (level() < 1) return []
      return T('service_sessions')
        .filter((s) => !s.ended_at)
        .map((s) => {
          const p = T('profiles').find((x) => x.id === s.user_id)
          return p && p.stato === 'attivo' ? { user_id: p.id, nome: p.nome, cognome: p.cognome, rank_id: p.rank_id, unit: s.unit, started_at: s.started_at } : null
        })
        .filter(Boolean)
        .sort((a, b) => (a!.started_at < b!.started_at ? -1 : 1))
    },
    public_gerarchia() {
      // Gli account di prova non compaiono: la gerarchia mostra solo i militari creati dal Comando
      return T('profiles')
        .filter((p) => p.stato === 'attivo' && !p._prova)
        .map((p) => ({ id: p.id, nome: p.nome, cognome: p.cognome, rank_id: p.rank_id, foto_url: p.foto_url }))
        .sort((a, b) => (rankOf(b.rank_id)?.ordine ?? 0) - (rankOf(a.rank_id)?.ordine ?? 0) || a.cognome.localeCompare(b.cognome))
    },
    submit_application(a) {
      const p = a.p
      if (T('settings').find((s) => s.key === 'bando_aperto')?.value !== true) deny('Il bando è attualmente chiuso')
      if (!p.ooc_nome?.trim() || !p.ic_nome?.trim() || !p.ic_cognome?.trim() || !p.discord?.trim()) deny('Compila tutti i campi obbligatori')
      const codice = code('RSRP')
      T('candidature').push({
        id: uuid(), codice, stato: 'in_attesa', messaggio_pubblico: '',
        ooc_nome: p.ooc_nome.trim(), ooc_eta: Number(p.ooc_eta), ooc_maturita: Number(p.ooc_maturita), discord: p.discord.trim(),
        ic_nome: p.ic_nome.trim(), ic_cognome: p.ic_cognome.trim(), ic_eta: Number(p.ic_eta), ic_laurea: p.ic_laurea ?? '',
        ic_fedina: p.ic_fedina, ic_porto_armi: !!p.ic_porto_armi, ic_perche: p.ic_perche, ic_descrizione: p.ic_descrizione, ic_perche_noi: p.ic_perche_noi,
        account_id: null, created_at: now(), updated_at: now(),
      })
      return codice
    },
    application_status(a) {
      const c = T('candidature').find((x) => x.codice === String(a.p_codice).trim().toUpperCase())
      return c ? [{ codice: c.codice, stato: c.stato, messaggio_pubblico: c.messaggio_pubblico, ic_nome: c.ic_nome, ic_cognome: c.ic_cognome, created_at: c.created_at, updated_at: c.updated_at }] : []
    },
    submit_booking(a) {
      const p = a.p
      if (!p.nome_ic?.trim() || !p.tipo?.trim()) deny('Compila tutti i campi obbligatori')
      if (!p.discord?.trim() && !p.telefono?.trim()) deny('Indica almeno un contatto (Discord o telefono)')
      const codice = code('PR')
      T('prenotazioni').push({
        id: uuid(), codice, tipo: p.tipo, attestato: p.attestato ?? '', nome_ic: p.nome_ic.trim(), discord: p.discord ?? '', telefono: p.telefono ?? '',
        data_preferita: p.data_preferita ?? '', ora_preferita: p.ora_preferita ?? '', messaggio: p.messaggio ?? '', stato: 'nuova',
        assegnata_a: null, note_interne: '', created_at: now(),
      })
      return codice
    },
  }

  const delay = <X>(x: X): Promise<X> => new Promise((res) => setTimeout(() => res(x), 60))

  return {
    mode: 'demo',
    async getUserId() {
      return session
    },
    async signIn(email, password) {
      const u = data.auth.find((x) => x.email === email.trim().toLowerCase() && x.password === password)
      if (!u) throw new Error('Email o password non corretti')
      session = u.id
      try {
        localStorage.setItem(SESSION_KEY, u.id)
      } catch {
        /* ignora */
      }
      emit()
    },
    async signOut() {
      session = null
      try {
        localStorage.removeItem(SESSION_KEY)
      } catch {
        /* ignora */
      }
      emit()
    },
    async changePassword(password) {
      if (password.length < 6) throw new Error('La password deve avere almeno 6 caratteri')
      const u = data.auth.find((x) => x.id === session)
      if (u) u.password = password
      save()
    },
    onAuthChange(cb) {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    async select<X>(table: string, q?: Query) {
      const rows = T(table).filter((r) => canRead(table, r))
      return delay(clone(applyQuery(rows, q)) as X[])
    },
    async insert<X>(table: string, row: Record<string, unknown>) {
      const full = { ...defaults(table), ...row }
      checkWrite(table, 'insert', full)
      if (table === 'units' && T('units').some((u) => u.nome === full.nome)) throw new Error('Esiste già un elemento con questo nome')
      if (table === 'sections' && T('sections').some((s) => s.slug === full.slug)) throw new Error('Esiste già una sezione con questo indirizzo')
      if (table === 'ranks' && T('ranks').some((s) => s.id === full.id)) throw new Error('Esiste già un grado con questo codice')
      T(table).push(full)
      audit(table, 'insert', full)
      save()
      return delay(clone(full) as X)
    },
    async update<X>(table: string, id: string, patch: Record<string, unknown>, idCol = 'id') {
      const r = T(table).find((x) => x[idCol] === id)
      if (!r || !canRead(table, r)) throw new Error('Permesso negato o elemento non trovato')
      const next = { ...r, ...patch }
      checkWrite(table, 'update', next, r)
      if (table === 'sections') Object.assign(next, { updated_at: now(), updated_by: session })
      if (table === 'candidature') {
        Object.assign(next, { updated_at: now() })
        if (r.stato !== next.stato) log(`Candidatura ${String(next.stato).replace('_', ' ')}`, `${r.codice} — ${r.ic_nome} ${r.ic_cognome}`)
      }
      Object.assign(r, next)
      audit(table, 'update', r)
      save()
      return delay(clone(r) as X)
    },
    async upsert<X>(table: string, row: Record<string, unknown>, onConflict: string) {
      const existing = T(table).find((x) => x[onConflict] === row[onConflict])
      if (existing) return this.update<X>(table, String(row[onConflict]), row, onConflict)
      return this.insert<X>(table, row)
    },
    async remove(table, id, idCol = 'id') {
      const r = T(table).find((x) => x[idCol] === id)
      if (!r) throw new Error('Elemento non trovato')
      checkWrite(table, 'delete', r, r)
      if (table === 'ranks' && T('profiles').some((p) => p.rank_id === id)) throw new Error('Elemento in uso: non può essere eliminato')
      data.tables[table] = T(table).filter((x) => x[idCol] !== id)
      if (table === 'candidature') data.tables.valutazioni = T('valutazioni').filter((v) => v.candidatura_id !== id)
      audit(table, 'delete', r)
      save()
      await delay(null)
    },
    async rpc<X>(fn: string, args: Record<string, unknown> = {}) {
      const f = rpcs[fn]
      if (!f) throw new Error(`Funzione ${fn} non disponibile in demo`)
      const res = f(args)
      save()
      return delay(clone(res ?? null) as X)
    },
    async upload(bucket, path, file) {
      if (bucket === 'riservato' && !canEdit()) deny()
      if (bucket === 'pubblico' && level() < 1) deny()
      const url = await new Promise<string>((res, rej) => {
        const fr = new FileReader()
        fr.onload = () => res(String(fr.result))
        fr.onerror = () => rej(new Error('Lettura del file non riuscita'))
        fr.readAsDataURL(file)
      })
      files.set(`${bucket}/${path}`, url)
      saveFiles()
      return path
    },
    publicUrl(bucket, path) {
      return files.get(`${bucket}/${path}`) ?? ''
    },
    async signedUrl(bucket, path) {
      if (level() < 1) deny()
      return files.get(`${bucket}/${path}`) ?? ''
    },
    async removeFile(bucket, path) {
      files.delete(`${bucket}/${path}`)
      saveFiles()
    },
  }
}

export function resetDemo() {
  try {
    localStorage.removeItem(DB_KEY)
    localStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(FILES_KEY)
  } catch {
    /* ignora */
  }
  location.reload()
}
