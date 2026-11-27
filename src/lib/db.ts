// Livello di accesso ai dati. Due implementazioni con la stessa interfaccia:
//  - Supabase (produzione): attiva quando VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY sono impostate
//  - Demo (anteprima): dati salvati solo nel browser, per provare il sito senza configurare nulla
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { createDemoAdapter } from './demo'

export interface Query {
  eq?: Record<string, unknown>
  neq?: Record<string, unknown>
  gte?: Record<string, unknown>
  isNull?: string[]
  order?: { col: string; asc?: boolean }[]
  limit?: number
}

export interface Adapter {
  mode: 'supabase' | 'demo'
  getUserId(): Promise<string | null>
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>
  changePassword(password: string): Promise<void>
  onAuthChange(cb: (uid: string | null) => void): () => void
  select<T>(table: string, q?: Query): Promise<T[]>
  insert<T>(table: string, row: Record<string, unknown>): Promise<T>
  update<T>(table: string, id: string, patch: Record<string, unknown>, idCol?: string): Promise<T>
  upsert<T>(table: string, row: Record<string, unknown>, onConflict: string): Promise<T>
  remove(table: string, id: string, idCol?: string): Promise<void>
  rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T>
  upload(bucket: string, path: string, file: File): Promise<string>
  publicUrl(bucket: string, path: string): string
  signedUrl(bucket: string, path: string): Promise<string>
  removeFile(bucket: string, path: string): Promise<void>
}

function traduci(msg: string): string {
  if (/Invalid login credentials/i.test(msg)) return 'Email o password non corretti'
  if (/Email not confirmed/i.test(msg)) return 'Email non confermata'
  if (/Invalid API key|No API key found/i.test(msg)) return 'Chiave Supabase non valida: controlla VITE_SUPABASE_ANON_KEY su Vercel e rifai il Redeploy'
  if (/Database error querying schema|Database error granting user|Database error finding user/i.test(msg)) return `Errore del database durante l'accesso (${msg}). Rilancia la correzione SQL indicata nella guida.`
  if (/permission denied for (table|schema|function|sequence)/i.test(msg)) return `Permessi del database mancanti (${msg}). Rilancia lo script SQL di installazione.`
  if (/row-level security|permission denied/i.test(msg)) return 'Permesso negato: il tuo grado non consente questa operazione'
  if (/JSON object requested|0 rows/i.test(msg)) return 'Permesso negato o elemento non trovato'
  if (/duplicate key/i.test(msg)) return 'Esiste già un elemento con questo nome'
  if (/violates foreign key/i.test(msg)) return 'Elemento in uso: non può essere eliminato'
  if (/Failed to fetch|NetworkError/i.test(msg)) return 'Connessione al server non riuscita'
  if (/Password should be at least/i.test(msg)) return 'La password deve avere almeno 6 caratteri'
  return msg
}

function fail(error: { message: string } | null): void {
  if (error) throw new Error(traduci(error.message))
}

function createSupabaseAdapter(url: string, key: string): Adapter {
  const sb: SupabaseClient = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } })

  return {
    mode: 'supabase',
    async getUserId() {
      const { data } = await sb.auth.getSession()
      return data.session?.user.id ?? null
    },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
      fail(error)
    },
    async signOut() {
      await sb.auth.signOut()
    },
    async changePassword(password) {
      const { error } = await sb.auth.updateUser({ password })
      fail(error)
    },
    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange((_e, session) => cb(session?.user.id ?? null))
      return () => data.subscription.unsubscribe()
    },
    async select<T>(table: string, q: Query = {}) {
      let query = sb.from(table).select('*')
      for (const [k, v] of Object.entries(q.eq ?? {})) query = query.eq(k, v as never)
      for (const [k, v] of Object.entries(q.neq ?? {})) query = query.neq(k, v as never)
      for (const [k, v] of Object.entries(q.gte ?? {})) query = query.gte(k, v as never)
      for (const k of q.isNull ?? []) query = query.is(k, null)
      for (const o of q.order ?? []) query = query.order(o.col, { ascending: o.asc ?? true })
      if (q.limit) query = query.limit(q.limit)
      const { data, error } = await query
      fail(error)
      return (data ?? []) as T[]
    },
    async insert<T>(table: string, row: Record<string, unknown>) {
      const { data, error } = await sb.from(table).insert(row).select().single()
      fail(error)
      return data as T
    },
    async update<T>(table: string, id: string, patch: Record<string, unknown>, idCol = 'id') {
      const { data, error } = await sb.from(table).update(patch).eq(idCol, id).select().single()
      fail(error)
      return data as T
    },
    async upsert<T>(table: string, row: Record<string, unknown>, onConflict: string) {
      const { data, error } = await sb.from(table).upsert(row, { onConflict }).select().single()
      fail(error)
      return data as T
    },
    async remove(table, id, idCol = 'id') {
      const { error, count } = await sb.from(table).delete({ count: 'exact' }).eq(idCol, id)
      fail(error)
      if (count === 0) throw new Error('Permesso negato o elemento non trovato')
    },
    async rpc<T>(fn: string, args: Record<string, unknown> = {}) {
      const { data, error } = await sb.rpc(fn, args)
      fail(error)
      return data as T
    },
    async upload(bucket, path, file) {
      const { error } = await sb.storage.from(bucket).upload(path, file, { upsert: false, contentType: file.type || undefined })
      fail(error)
      return path
    },
    publicUrl(bucket, path) {
      return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl
    },
    async signedUrl(bucket, path) {
      const { data, error } = await sb.storage.from(bucket).createSignedUrl(path, 60 * 60)
      fail(error)
      return data!.signedUrl
    },
    async removeFile(bucket, path) {
      const { error } = await sb.storage.from(bucket).remove([path])
      fail(error)
    },
  }
}

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY_ = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const db: Adapter = URL_ && KEY_ ? createSupabaseAdapter(URL_, KEY_) : createDemoAdapter()
export const IS_DEMO = db.mode === 'demo'
