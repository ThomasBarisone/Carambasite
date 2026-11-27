// Funzioni di alto livello usate dalle pagine.
import { db } from './db'
import { SETTINGS_SEED } from '../data/seed'
import type {
  Candidatura, CandidaturaInput, Comunicato, DashboardStats, Documento, GerarchiaEntry, ListinoItem, LogEntry,
  ModificaAccount, NuovoAccount, OnDuty, Prenotazione, PrenotazioneInput, Profile, Provvedimento, Rank, Ricercato,
  Section, ServiceSession, Settings, StatoAccount, StatoPratica, Unit, Valutazione, Verbale, AreaSezione,
} from './types'

type Patch<T> = Partial<T> & Record<string, unknown>

// ------------------------------------------------------------ impostazioni
export async function getSettings(): Promise<Settings> {
  const rows = await db.select<{ key: string; value: unknown }>('settings')
  const s = { ...SETTINGS_SEED } as Record<string, unknown>
  for (const r of rows) s[r.key] = r.value
  return s as unknown as Settings
}
export const saveSetting = <K extends keyof Settings>(key: K, value: Settings[K]) =>
  db.upsert('settings', { key, value, updated_at: new Date().toISOString() }, 'key')

export async function getDiscordWebhook(): Promise<string> {
  const rows = await db.select<{ key: string; value: string }>('secret_settings', { eq: { key: 'discord_webhook' } })
  return (rows[0]?.value as string) ?? ''
}
export const saveDiscordWebhook = (url: string) => db.upsert('secret_settings', { key: 'discord_webhook', value: url }, 'key')

// ------------------------------------------------------------ gradi e unità
export const getRanks = () => db.select<Rank>('ranks', { order: [{ col: 'ordine' }] })
export const saveRank = (r: Rank, isNew: boolean) =>
  isNew ? db.insert<Rank>('ranks', { ...r }) : db.update<Rank>('ranks', r.id, { nome: r.nome, abbr: r.abbr, livello: r.livello, ordine: r.ordine, insegna: r.insegna })
export const deleteRank = (id: string) => db.remove('ranks', id)

export const getUnits = () => db.select<Unit>('units', { order: [{ col: 'ordine' }, { col: 'nome' }] })
export const addUnit = (nome: string, ordine: number) => db.insert<Unit>('units', { nome, ordine, attiva: true })
export const updateUnit = (id: string, patch: Patch<Unit>) => db.update<Unit>('units', id, patch)
export const deleteUnit = (id: string) => db.remove('units', id)

// ------------------------------------------------------------ account
export const getProfiles = () => db.select<Profile>('profiles', { order: [{ col: 'cognome' }] })
export async function getProfile(id: string): Promise<Profile | null> {
  const rows = await db.select<Profile>('profiles', { eq: { id } })
  return rows[0] ?? null
}
export const createAccount = (a: NuovoAccount) =>
  db.rpc<string>('create_account', {
    p_email: a.email, p_password: a.password, p_nome: a.nome, p_cognome: a.cognome, p_rank_id: a.rank_id, p_discord: a.discord, p_telefono: a.telefono,
  })
export const updateAccount = (id: string, a: ModificaAccount) =>
  db.rpc('update_account', { p_id: id, p_email: a.email, p_nome: a.nome, p_cognome: a.cognome, p_rank_id: a.rank_id, p_discord: a.discord, p_telefono: a.telefono })
export const setAccountStatus = (id: string, stato: StatoAccount) => db.rpc('set_account_status', { p_id: id, p_stato: stato })
export const deleteAccount = (id: string) => db.rpc('delete_account', { p_id: id })
export const resetPassword = (id: string, password: string) => db.rpc('reset_password', { p_id: id, p_password: password })
export const setEditor = (id: string, value: boolean) => db.rpc('set_editor', { p_id: id, p_value: value })
export const updateMyProfile = (p: { discord: string; telefono: string; foto_url: string; bio: string }) =>
  db.rpc('update_my_profile', { p_discord: p.discord, p_telefono: p.telefono, p_foto_url: p.foto_url, p_bio: p.bio })

// ------------------------------------------------------------ servizio
export const serviceStart = (unit: string) => db.rpc<ServiceSession>('service_start', { p_unit: unit })
export const serviceStop = () => db.rpc('service_stop')
export const serviceForceStop = (id: string) => db.rpc('service_force_stop', { p_session: id })
export async function getOpenSession(userId: string): Promise<ServiceSession | null> {
  const rows = await db.select<ServiceSession>('service_sessions', { eq: { user_id: userId }, isNull: ['ended_at'] })
  return rows[0] ?? null
}
export const getSessions = (opts: { from?: string; userId?: string; limit?: number } = {}) =>
  db.select<ServiceSession>('service_sessions', {
    eq: opts.userId ? { user_id: opts.userId } : undefined,
    gte: opts.from ? { started_at: opts.from } : undefined,
    order: [{ col: 'started_at', asc: false }],
    limit: opts.limit,
  })
export const getOpenSessions = () => db.select<ServiceSession>('service_sessions', { isNull: ['ended_at'], order: [{ col: 'started_at' }] })
export const dashboardStats = () => db.rpc<DashboardStats>('dashboard_stats')
export const onDutyNow = async () => (await db.rpc<OnDuty[]>('on_duty_now')) ?? []
export const publicGerarchia = async () => (await db.rpc<GerarchiaEntry[]>('public_gerarchia')) ?? []

// ------------------------------------------------------------ sezioni
export const getSections = (area: AreaSezione) => db.select<Section>('sections', { eq: { area }, order: [{ col: 'ordine' }, { col: 'titolo' }] })
export const getAllSections = () => db.select<Section>('sections', { order: [{ col: 'area' }, { col: 'ordine' }] })
export async function getSection(slug: string): Promise<Section | null> {
  const rows = await db.select<Section>('sections', { eq: { slug } })
  return rows[0] ?? null
}
export const updateSection = (id: string, patch: Patch<Section>) => db.update<Section>('sections', id, patch)
export const createSection = (s: Omit<Section, 'id' | 'updated_at' | 'updated_by'>) => db.insert<Section>('sections', { ...s })
export const deleteSection = (id: string) => db.remove('sections', id)

// ------------------------------------------------------------ listini
export const getListino = () => db.select<ListinoItem>('listino_items', { order: [{ col: 'ordine' }] })
export const saveListinoItem = (item: Partial<ListinoItem>) => {
  const { id, ...rest } = item
  return id ? db.update<ListinoItem>('listino_items', id, rest) : db.insert<ListinoItem>('listino_items', rest)
}
export const deleteListinoItem = (id: string) => db.remove('listino_items', id)

// ------------------------------------------------------------ file e documenti
function safeName(name: string) {
  return name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '_').slice(-80)
}
export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Il file deve essere un\'immagine')
  if (file.size > 5 * 1024 * 1024) throw new Error('Immagine troppo grande (massimo 5 MB)')
  const path = `${folder}/${Date.now()}-${safeName(file.name)}`
  await db.upload('pubblico', path, file)
  return db.publicUrl('pubblico', path)
}

export const getDocuments = () => db.select<Documento>('documents', { order: [{ col: 'created_at', asc: false }] })
export async function uploadDocument(file: File, meta: { titolo: string; descrizione: string; categoria: string; pubblico: boolean; uploaded_by: string }) {
  if (file.size > 25 * 1024 * 1024) throw new Error('File troppo grande (massimo 25 MB)')
  const bucket = meta.pubblico ? 'pubblico' : 'riservato'
  const path = `documenti/${meta.categoria}/${Date.now()}-${safeName(file.name)}`
  await db.upload(bucket, path, file)
  try {
    return await db.insert<Documento>('documents', { ...meta, bucket, path, mime: file.type, size: file.size })
  } catch (e) {
    await db.removeFile(bucket, path).catch(() => undefined)
    throw e
  }
}
/** Documento salvato come link esterno (es. Google Docs): bucket = 'link', path = indirizzo. */
export const isLink = (d: Documento) => d.bucket === 'link'

export async function addDocumentLink(url: string, meta: { titolo: string; descrizione: string; categoria: string; pubblico: boolean; uploaded_by: string }) {
  const u = url.trim()
  if (!/^https?:\/\/\S+$/i.test(u)) throw new Error('Inserisci un link valido che inizi con https://')
  return db.insert<Documento>('documents', { ...meta, bucket: 'link', path: u, mime: 'link', size: 0 })
}

/** Per i link di Google Docs/Fogli/Presentazioni/Drive restituisce l'indirizzo di anteprima incorporabile nel sito. */
export function googlePreviewUrl(url: string): string | null {
  const m = url.match(/^https:\/\/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([\w-]+)/)
  if (m) return `https://docs.google.com/${m[1]}/d/${m[2]}/preview`
  const f = url.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/)
  if (f) return `https://drive.google.com/file/d/${f[1]}/preview`
  return null
}

export async function deleteDocument(d: Documento) {
  await db.remove('documents', d.id)
  if (!isLink(d)) await db.removeFile(d.bucket, d.path).catch(() => undefined)
}
export const documentUrl = (d: Documento) =>
  isLink(d) ? Promise.resolve(d.path) : d.bucket === 'pubblico' ? Promise.resolve(db.publicUrl(d.bucket, d.path)) : db.signedUrl(d.bucket, d.path)

// ------------------------------------------------------------ candidature
export const submitApplication = (c: CandidaturaInput) => db.rpc<string>('submit_application', { p: c })
export async function applicationStatus(codice: string): Promise<StatoPratica | null> {
  const rows = await db.rpc<StatoPratica[]>('application_status', { p_codice: codice })
  return rows?.[0] ?? null
}
export const getCandidature = () => db.select<Candidatura>('candidature', { order: [{ col: 'created_at', asc: false }] })
export const updateCandidatura = (id: string, patch: Patch<Candidatura>) => db.update<Candidatura>('candidature', id, patch)
export const deleteCandidatura = (id: string) => db.remove('candidature', id)
export const getValutazioni = () => db.select<Valutazione>('valutazioni', { order: [{ col: 'created_at' }] })
export const addValutazione = (v: { candidatura_id: string; autore_id: string; voto: number | null; nota: string }) => db.insert<Valutazione>('valutazioni', v)
export const deleteValutazione = (id: string) => db.remove('valutazioni', id)

// ------------------------------------------------------------ prenotazioni
export const submitBooking = (p: PrenotazioneInput) => db.rpc<string>('submit_booking', { p })
export const getPrenotazioni = () => db.select<Prenotazione>('prenotazioni', { order: [{ col: 'created_at', asc: false }] })
export const updatePrenotazione = (id: string, patch: Patch<Prenotazione>) => db.update<Prenotazione>('prenotazioni', id, patch)
export const deletePrenotazione = (id: string) => db.remove('prenotazioni', id)

// ------------------------------------------------------------ provvedimenti
export const getProvvedimenti = (userId?: string) =>
  db.select<Provvedimento>('provvedimenti', { eq: userId ? { user_id: userId } : undefined, order: [{ col: 'created_at', asc: false }] })
export const addProvvedimento = (p: { user_id: string; autore_id: string; tipo: 'richiamo' | 'encomio'; motivo: string }) => db.insert<Provvedimento>('provvedimenti', p)
export const deleteProvvedimento = (id: string) => db.remove('provvedimenti', id)

// ------------------------------------------------------------ comunicati
export const getComunicati = (soloPubblici: boolean) =>
  db.select<Comunicato>('comunicati', { eq: soloPubblici ? { pubblico: true } : undefined, order: [{ col: 'in_evidenza', asc: false }, { col: 'created_at', asc: false }] })
export const getBacheca = () => db.select<Comunicato>('comunicati', { eq: { pubblico: false }, order: [{ col: 'in_evidenza', asc: false }, { col: 'created_at', asc: false }] })
export const saveComunicato = (c: Partial<Comunicato>) => {
  const { id, ...rest } = c
  return id ? db.update<Comunicato>('comunicati', id, rest) : db.insert<Comunicato>('comunicati', rest)
}
export const deleteComunicato = (id: string) => db.remove('comunicati', id)

// ------------------------------------------------------------ verbali
export const getVerbali = () => db.select<Verbale>('verbali', { order: [{ col: 'created_at', asc: false }] })
export const saveVerbale = (v: Partial<Verbale>) => {
  const { id, numero: _n, created_at: _c, ...rest } = v
  return id ? db.update<Verbale>('verbali', id, rest) : db.insert<Verbale>('verbali', rest)
}
export const deleteVerbale = (id: string) => db.remove('verbali', id)

// ------------------------------------------------------------ ricercati
export const getRicercati = () => db.select<Ricercato>('ricercati', { order: [{ col: 'stato', asc: false }, { col: 'created_at', asc: false }] })
export const saveRicercato = (r: Partial<Ricercato>) => {
  const { id, created_at: _c, ...rest } = r
  return id ? db.update<Ricercato>('ricercati', id, rest) : db.insert<Ricercato>('ricercati', rest)
}
export const deleteRicercato = (id: string) => db.remove('ricercati', id)

// ------------------------------------------------------------ registro
export const getLog = (limit = 300) => db.select<LogEntry>('audit_log', { order: [{ col: 'created_at', asc: false }], limit })
