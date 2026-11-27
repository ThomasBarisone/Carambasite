// Genera supabase/02_dati_iniziali.sql e supabase/setup_completo.sql
// a partire dai dati in src/data. Uso: npm run gen:sql
import { readFileSync, writeFileSync } from 'node:fs'
import { RANKS_SEED, UNITS_SEED, SETTINGS_SEED, COMUNICATI_SEED } from '../src/data/seed'
import { SEZIONI_FORMAZIONE, SEZIONI_RISERVATE } from '../src/data/contenuti'
import { LISTINI_SEED } from '../src/data/listini'

const q = (v: unknown): string => {
  if (v === null || v === undefined) return 'null'
  if (typeof v === 'number') return String(v)
  if (typeof v === 'boolean') return v ? 'true' : 'false'
  return `'${String(v).replace(/'/g, "''")}'`
}
const j = (v: unknown) => `${q(JSON.stringify(v))}::jsonb`

const out: string[] = []
out.push(`-- =====================================================================
--  DATI INIZIALI — generati automaticamente da src/data (npm run gen:sql)
--  Non vengono duplicati se lo script viene rilanciato.
-- =====================================================================
`)

out.push('-- Gradi')
out.push(
  `insert into public.ranks (id, nome, abbr, livello, ordine, insegna) values\n` +
    RANKS_SEED.map((r) => `  (${q(r.id)}, ${q(r.nome)}, ${q(r.abbr)}, ${r.livello}, ${r.ordine}, ${q(r.insegna)})`).join(',\n') +
    `\non conflict (id) do nothing;\n`,
)

out.push('-- Unità (PMZ)')
out.push(
  `insert into public.units (nome, ordine) values\n` +
    UNITS_SEED.map((u, i) => `  (${q(u)}, ${(i + 1) * 10})`).join(',\n') +
    `\non conflict (nome) do nothing;\n`,
)

out.push('-- Impostazioni')
out.push(
  `insert into public.settings (key, value) values\n` +
    Object.entries(SETTINGS_SEED)
      .map(([k, v]) => `  (${q(k)}, ${j(v)})`)
      .join(',\n') +
    `\non conflict (key) do nothing;\n`,
)
out.push(`insert into public.secret_settings (key, value) values ('discord_webhook', '""'::jsonb) on conflict (key) do nothing;\n`)

out.push('-- Sezioni (materiale formativo e area riservata)')
const sezioni = [...SEZIONI_FORMAZIONE, ...SEZIONI_RISERVATE]
out.push(
  `insert into public.sections (slug, titolo, icona, area, livello_min, contenuto, ordine) values\n` +
    sezioni
      .map((s) => `  (${q(s.slug)}, ${q(s.titolo)}, ${q(s.icona)}, ${q(s.area)}, ${s.livello_min}, ${q(s.contenuto)}, ${s.ordine})`)
      .join(',\n') +
    `\non conflict (slug) do nothing;\n`,
)

out.push('-- Listini (codice penale, codice della strada, attestati)')
out.push(
  `insert into public.listino_items (listino, categoria, articolo, rubrica, descrizione, note, importo, mesi, punti, accessoria, ordine)\nselect * from (values\n` +
    LISTINI_SEED.map(
      (l) =>
        `  (${q(l.listino)}, ${q(l.categoria)}, ${q(l.articolo)}, ${q(l.rubrica)}, ${q(l.descrizione)}, ${q(l.note)}, ${l.importo === null ? 'null::numeric' : l.importo + '::numeric'}, ${l.mesi === null ? 'null::int' : l.mesi}, ${l.punti === null ? 'null::int' : l.punti}, ${q(l.accessoria)}, ${l.ordine})`,
    ).join(',\n') +
    `\n) as v(listino, categoria, articolo, rubrica, descrizione, note, importo, mesi, punti, accessoria, ordine)\nwhere not exists (select 1 from public.listino_items);\n`,
)

out.push('-- Comunicati')
out.push(
  `insert into public.comunicati (titolo, testo, pubblico, in_evidenza, created_at)\nselect * from (values\n` +
    COMUNICATI_SEED.map((c) => `  (${q(c.titolo)}, ${q(c.testo)}, ${q(c.pubblico)}, ${q(c.in_evidenza)}, ${q(c.created_at)}::timestamptz)`).join(',\n') +
    `\n) as v(titolo, testo, pubblico, in_evidenza, created_at)\nwhere not exists (select 1 from public.comunicati);\n`,
)

const seed = out.join('\n')
writeFileSync('supabase/02_dati_iniziali.sql', seed)
const schema = readFileSync('supabase/01_schema.sql', 'utf8')
writeFileSync(
  'supabase/setup_completo.sql',
  `-- FILE UNICO DA INCOLLARE NEL SQL EDITOR DI SUPABASE (schema + dati iniziali)\n\n${schema}\n\n${seed}\n`,
)
console.log(`OK: ${RANKS_SEED.length} gradi, ${UNITS_SEED.length} unità, ${sezioni.length} sezioni, ${LISTINI_SEED.length} voci di listino`)
