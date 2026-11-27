// Tipi condivisi tra sito, modalità demo e database Supabase.

export type Livello = 1 | 2 | 3 | 4 | 5

export const LIVELLI: { id: Livello; nome: string; singolare: string }[] = [
  { id: 1, nome: 'Carabinieri', singolare: 'Carabiniere' },
  { id: 2, nome: 'Brigadieri', singolare: 'Brigadiere' },
  { id: 3, nome: 'Ispettori', singolare: 'Ispettore' },
  { id: 4, nome: 'Ufficiali', singolare: 'Ufficiale' },
  { id: 5, nome: 'Generali', singolare: 'Generale' },
]

export interface Rank {
  id: string
  nome: string
  abbr: string
  livello: Livello
  ordine: number
  insegna: string
}

export type StatoAccount = 'attivo' | 'sospeso' | 'espulso'

export interface Profile {
  id: string
  email: string
  nome: string
  cognome: string
  rank_id: string
  matricola: string
  discord: string
  telefono: string
  foto_url: string
  bio: string
  stato: StatoAccount
  is_editor: boolean
  arruolato_il: string
  created_at: string
}

export interface Unit {
  id: string
  nome: string
  ordine: number
  attiva: boolean
}

export interface ServiceSession {
  id: string
  user_id: string
  unit: string
  started_at: string
  ended_at: string | null
  chiuso_da: string | null
}

export type AreaSezione = 'pubblica' | 'riservata' | 'formazione'

export interface Section {
  id: string
  slug: string
  titolo: string
  icona: string
  area: AreaSezione
  livello_min: number
  contenuto: string
  ordine: number
  updated_at: string
  updated_by: string | null
}

export type ListinoTipo = 'cp' | 'cds' | 'attestati'

export interface ListinoItem {
  id: string
  listino: ListinoTipo
  categoria: string
  articolo: string
  rubrica: string
  descrizione: string
  note: string
  importo: number | null
  mesi: number | null
  punti: number | null
  accessoria: string
  ordine: number
}

export interface Documento {
  id: string
  titolo: string
  descrizione: string
  categoria: string
  pubblico: boolean
  bucket: string
  path: string
  mime: string
  size: number
  created_at: string
  uploaded_by: string | null
}

export type StatoCandidatura = 'in_attesa' | 'in_valutazione' | 'colloquio' | 'accettata' | 'respinta'

export interface CandidaturaInput {
  ooc_nome: string
  ooc_eta: number
  ooc_maturita: number
  discord: string
  ic_nome: string
  ic_cognome: string
  ic_eta: number
  ic_laurea: string
  ic_fedina: 'pulita' | 'non_pulita'
  ic_porto_armi: boolean
  ic_perche: string
  ic_descrizione: string
  ic_perche_noi: string
}

export interface Candidatura extends CandidaturaInput {
  id: string
  codice: string
  stato: StatoCandidatura
  messaggio_pubblico: string
  account_id: string | null
  created_at: string
  updated_at: string
}

export interface StatoPratica {
  codice: string
  stato: StatoCandidatura
  messaggio_pubblico: string
  ic_nome: string
  ic_cognome: string
  created_at: string
  updated_at: string
}

export interface Valutazione {
  id: string
  candidatura_id: string
  autore_id: string | null
  voto: number | null
  nota: string
  created_at: string
}

export type StatoPrenotazione = 'nuova' | 'confermata' | 'completata' | 'annullata'

export interface PrenotazioneInput {
  tipo: string
  attestato: string
  nome_ic: string
  discord: string
  telefono: string
  data_preferita: string
  ora_preferita: string
  messaggio: string
}

export interface Prenotazione extends PrenotazioneInput {
  id: string
  codice: string
  stato: StatoPrenotazione
  assegnata_a: string | null
  note_interne: string
  created_at: string
}

export interface Provvedimento {
  id: string
  user_id: string
  autore_id: string | null
  tipo: 'richiamo' | 'encomio'
  motivo: string
  created_at: string
}

export interface Comunicato {
  id: string
  titolo: string
  testo: string
  pubblico: boolean
  in_evidenza: boolean
  autore_id: string | null
  created_at: string
}

export interface ReatoVerbale {
  id: string
  articolo: string
  rubrica: string
  importo: number
  mesi: number
  punti: number
  qty: number
}

export interface Verbale {
  id: string
  numero: string
  autore_id: string | null
  data: string
  luogo: string
  soggetto_nome: string
  soggetto_cognome: string
  soggetto_nascita: string
  colleghi: string
  reati: ReatoVerbale[]
  multa_totale: number
  mesi_totali: number
  punti_totali: number
  sequestri: string
  descrizione: string
  created_at: string
}

export interface Ricercato {
  id: string
  nome: string
  cognome: string
  alias: string
  foto_url: string
  reati: string
  pericolosita: 'bassa' | 'media' | 'alta' | 'estrema'
  taglia: number | null
  stato: 'ricercato' | 'catturato'
  note: string
  created_at: string
}

export interface LogEntry {
  id: string
  autore_id: string | null
  autore_nome: string
  azione: string
  dettagli: string
  created_at: string
}

export interface Reparto {
  sigla: string
  titolo: string
  descrizione: string
  icona: string
}

export interface FotoGalleria {
  url: string
  didascalia: string
}

export interface Settings {
  bando_aperto: boolean
  bando_testo: string
  discord_url: string
  hero_titolo: string
  hero_sottotitolo: string
  hero_motto: string
  hero_immagine: string
  chi_siamo: string
  numero_emergenza: string
  ore_minime: number
  reparti: Reparto[]
  galleria: FotoGalleria[]
}

export interface DashboardStats {
  in_servizio: number
  effettivi: number
  ore_settimana: number
  mie_ore: number
  candidature_nuove: number
  prenotazioni_nuove: number
}

export interface OnDuty {
  user_id: string
  nome: string
  cognome: string
  rank_id: string
  unit: string
  started_at: string
}

export interface GerarchiaEntry {
  id: string
  nome: string
  cognome: string
  rank_id: string
  foto_url: string
}

export interface NuovoAccount {
  email: string
  password: string
  nome: string
  cognome: string
  rank_id: string
  discord: string
  telefono: string
}

export interface ModificaAccount {
  email: string
  nome: string
  cognome: string
  rank_id: string
  discord: string
  telefono: string
}
