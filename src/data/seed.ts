// Dati iniziali del sito. Vengono usati:
//  - dalla modalità demo (quando Supabase non è configurato)
//  - dallo script che genera supabase/02_dati_iniziali.sql
// Dopo l'installazione tutto si modifica dal pannello del sito.
import type { Comunicato, Rank, Settings } from '../lib/types'

export const RANKS_SEED: Rank[] = [
  { id: 'allievo-carabiniere', nome: 'Allievo Carabiniere', abbr: 'All. Car.', livello: 1, ordine: 1, insegna: 'plain' },
  { id: 'carabiniere', nome: 'Carabiniere', abbr: 'Car.', livello: 1, ordine: 2, insegna: 'plain' },
  { id: 'carabiniere-scelto', nome: 'Carabiniere Scelto', abbr: 'Car. Sc.', livello: 1, ordine: 3, insegna: 'chev-red-1' },
  { id: 'appuntato', nome: 'Appuntato', abbr: 'App.', livello: 1, ordine: 4, insegna: 'chev-red-2' },
  { id: 'appuntato-scelto', nome: 'Appuntato Scelto', abbr: 'App. Sc.', livello: 1, ordine: 5, insegna: 'chev-red-3' },
  { id: 'appuntato-scelto-qs', nome: 'Appuntato Scelto Qualifica Speciale', abbr: 'App. Sc. Q.S.', livello: 1, ordine: 6, insegna: 'chev-red-3-star' },
  { id: 'vice-brigadiere', nome: 'Vice Brigadiere', abbr: 'V. Brig.', livello: 2, ordine: 7, insegna: 'chev-silver-1' },
  { id: 'brigadiere', nome: 'Brigadiere', abbr: 'Brig.', livello: 2, ordine: 8, insegna: 'chev-silver-2' },
  { id: 'brigadiere-capo', nome: 'Brigadiere Capo', abbr: 'Brig. Ca.', livello: 2, ordine: 9, insegna: 'chev-silver-3' },
  { id: 'brigadiere-capo-qs', nome: 'Brigadiere Capo Qualifica Speciale', abbr: 'Brig. Ca. Q.S.', livello: 2, ordine: 10, insegna: 'chev-silver-3-star' },
  { id: 'allievo-maresciallo', nome: 'Allievo Maresciallo', abbr: 'All. M.llo', livello: 2, ordine: 11, insegna: 'am' },
  { id: 'maresciallo', nome: 'Maresciallo', abbr: 'M.llo', livello: 3, ordine: 12, insegna: 'bar-1' },
  { id: 'maresciallo-ordinario', nome: 'Maresciallo Ordinario', abbr: 'M.llo Ord.', livello: 3, ordine: 13, insegna: 'bar-2' },
  { id: 'maresciallo-capo', nome: 'Maresciallo Capo', abbr: 'M.llo Ca.', livello: 3, ordine: 14, insegna: 'bar-3' },
  { id: 'maresciallo-maggiore', nome: 'Maresciallo Maggiore', abbr: 'M.llo Magg.', livello: 3, ordine: 15, insegna: 'bar-3-red' },
  { id: 'luogotenente', nome: 'Luogotenente', abbr: 'Lgt.', livello: 3, ordine: 16, insegna: 'lgt' },
  { id: 'luogotenente-cs', nome: 'Luogotenente Cariche Speciali', abbr: 'Lgt. C.S.', livello: 3, ordine: 17, insegna: 'lgt-cs' },
  { id: 'sottotenente', nome: 'Sottotenente', abbr: 'S.Ten.', livello: 4, ordine: 18, insegna: 'star-1' },
  { id: 'tenente', nome: 'Tenente', abbr: 'Ten.', livello: 4, ordine: 19, insegna: 'star-2' },
  { id: 'capitano', nome: 'Capitano', abbr: 'Cap.', livello: 4, ordine: 20, insegna: 'star-3' },
  { id: 'maggiore', nome: 'Maggiore', abbr: 'Magg.', livello: 4, ordine: 21, insegna: 'tower-1' },
  { id: 'tenente-colonnello', nome: 'Tenente Colonnello', abbr: 'Ten. Col.', livello: 4, ordine: 22, insegna: 'tower-2' },
  { id: 'colonnello', nome: 'Colonnello', abbr: 'Col.', livello: 4, ordine: 23, insegna: 'tower-3' },
  { id: 'generale-brigata', nome: 'Generale di Brigata', abbr: 'Gen. B.', livello: 5, ordine: 24, insegna: 'gen-1' },
  { id: 'generale-divisione', nome: 'Generale di Divisione', abbr: 'Gen. D.', livello: 5, ordine: 25, insegna: 'gen-2' },
  { id: 'comandante-generale', nome: 'Comandante Generale', abbr: 'Com. Gen.', livello: 5, ordine: 26, insegna: 'gen-cg' },
]

// COMANDO = servizio al desk in caserma; PMZ = pattuglie del Radiomobile
export const UNITS_SEED = ['COMANDO', 'PMZ 11', 'PMZ 13', 'PMZ 15', 'PMZ 17', 'PMZ 19', 'PMZ 21', 'PMZ 23', 'PMZ 25']

export const SETTINGS_SEED: Settings = {
  bando_aperto: true,
  bando_testo:
    "Il Comando ricerca nuovi Allievi Carabinieri. Se hai senso del dovere, rispetto per le regole e voglia di fare roleplay serio, compila la candidatura: verrai ricontattato su Discord per il colloquio.",
  discord_url: '',
  hero_titolo: 'Arma dei Carabinieri',
  hero_sottotitolo: 'Comando Provinciale di Roma Sovrana',
  hero_motto: 'Nei Secoli Fedele',
  hero_immagine: '',
  chi_siamo:
    "L'Arma dei Carabinieri di Roma Sovrana RP garantisce sicurezza, ordine pubblico e legalità in tutta la città. Pattuglie del Radiomobile 24 ore su 24, controlli stradali, indagini e vicinanza ai cittadini: ogni militare indossa la divisa con disciplina e onore.",
  numero_emergenza: '112',
  ore_minime: 5,
  reparti: [
    { sigla: 'N.O.R.M.', titolo: 'Nucleo Operativo e Radiomobile', descrizione: 'Pronto intervento 24 ore su 24 con le gazzelle PMZ. Il primo volto dell\'Arma sulle strade di Roma Sovrana.', icona: 'siren' },
    { sigla: 'STAZIONE', titolo: 'Stazione Carabinieri', descrizione: 'Il presidio sul territorio: denunce, colloqui, attestati e rapporto diretto con i cittadini.', icona: 'landmark' },
    { sigla: 'R.O.S.', titolo: 'Raggruppamento Operativo Speciale', descrizione: 'Investigazioni d\'élite contro criminalità organizzata e traffici illeciti.', icona: 'search' },
    { sigla: 'G.I.S.', titolo: 'Gruppo di Intervento Speciale', descrizione: 'Teste di cuoio dell\'Arma: interventi ad alto rischio, ostaggi e minacce armate.', icona: 'crosshair' },
    { sigla: 'N.A.S.', titolo: 'Nucleo Antisofisticazioni e Sanità', descrizione: 'Controlli igienico-sanitari sulle attività alimentari e verifica degli attestati HACCP.', icona: 'clipboard-check' },
  ],
  galleria: [],
}

export const COMUNICATI_SEED: Omit<Comunicato, 'id' | 'autore_id'>[] = [
  {
    titolo: 'Online il nuovo portale dell\'Arma',
    testo:
      "Benvenuti sul portale ufficiale della fazione Carabinieri di Roma Sovrana RP. Da qui potete prenotare un appuntamento in caserma, consultare i listini delle sanzioni e degli attestati, candidarvi al bando di arruolamento e studiare il materiale formativo.",
    pubblico: true,
    in_evidenza: true,
    created_at: '2026-11-27T10:00:00Z',
  },
  {
    titolo: 'Bando di arruolamento aperto',
    testo:
      'È aperto il bando per Allievi Carabinieri. Compilate la candidatura nella sezione Bando: riceverete un codice pratica per seguirne lo stato. I candidati selezionati saranno contattati su Discord per il colloquio.',
    pubblico: true,
    in_evidenza: false,
    created_at: '2026-11-26T18:00:00Z',
  },
  {
    titolo: 'Benvenuti nell\'area riservata',
    testo:
      "Ricordate di prendere servizio dal pulsante in alto scegliendo la vostra PMZ e di chiuderlo a fine turno. Le ore settimanali si azzerano ogni lunedì. Per dubbi rivolgetevi al vostro superiore diretto.",
    pubblico: false,
    in_evidenza: true,
    created_at: '2026-11-27T09:00:00Z',
  },
]

export const TIPI_PRENOTAZIONE = [
  'Colloquio di arruolamento',
  'Denuncia / Querela',
  'Rilascio o rinnovo attestato',
  'Ritiro veicolo sequestrato',
  'Altro',
]

export const CATEGORIE_DOCUMENTI: { id: string; nome: string; descrizione: string }[] = [
  { id: 'codice-penale', nome: 'Codice Penale', descrizione: 'Codice penale e codice della strada in vigore' },
  { id: 'direttive', nome: 'Direttive', descrizione: 'Direttive del Comando e della Procura' },
  { id: 'regolamento', nome: 'Regolamento', descrizione: 'Regolamento interno e disciplinare' },
  { id: 'materiale', nome: 'Materiale formativo', descrizione: 'PDF e dispense per la formazione' },
  { id: 'modulistica', nome: 'Modulistica', descrizione: 'Moduli, verbali e fac-simile' },
  { id: 'altro', nome: 'Altro', descrizione: 'Altri documenti' },
]
