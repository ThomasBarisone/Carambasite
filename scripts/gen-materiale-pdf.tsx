// Genera il PDF del Materiale Formativo con gli stessi testi della pagina "Materiale formativo" del sito.
// Uso: npm run gen:pdf               → aggiorna public/materiale-formativo.pdf (quello scaricabile dal sito),
//                                       la copertina public/img/materiale-copertina.jpg e src/data/materialePdf.ts
//      npm run gen:pdf -- altro.pdf  → crea solo il PDF nel percorso indicato
// Serve Chromium con Playwright (non è una dipendenza del sito: si usa quello installato sul computer).
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { Children, isValidElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { SEZIONI_FORMAZIONE } from '../src/data/contenuti'
import { RANKS_SEED } from '../src/data/seed'
import { LIVELLI } from '../src/lib/types'
import { Insegna } from '../src/components/Insegna'

const ROOT = resolve(import.meta.dirname, '..')
const PER_IL_SITO = !process.argv[2]
const OUT = resolve(process.argv[2] ?? join(ROOT, 'public/materiale-formativo.pdf'))

// ------------------------------------------------------------ risorse incorporate (font e loghi)
const b64 = (p: string) => readFileSync(join(ROOT, p)).toString('base64')
const font = (family: string, file: string, weight: number, style = 'normal') =>
  `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};font-display:block;src:url(data:font/woff2;base64,${b64(`node_modules/@fontsource/${file}`)}) format('woff2')}`
const FONTS = [
  font('Inter', 'inter/files/inter-latin-400-normal.woff2', 400),
  font('Inter', 'inter/files/inter-latin-400-italic.woff2', 400, 'italic'),
  font('Inter', 'inter/files/inter-latin-500-normal.woff2', 500),
  font('Inter', 'inter/files/inter-latin-600-normal.woff2', 600),
  font('Inter', 'inter/files/inter-latin-600-italic.woff2', 600, 'italic'),
  font('Inter', 'inter/files/inter-latin-700-normal.woff2', 700),
  font('Oswald', 'oswald/files/oswald-latin-400-normal.woff2', 400),
  font('Oswald', 'oswald/files/oswald-latin-500-normal.woff2', 500),
  font('Oswald', 'oswald/files/oswald-latin-600-normal.woff2', 600),
  font('Cinzel', 'cinzel/files/cinzel-latin-600-normal.woff2', 600),
  font('Cinzel', 'cinzel/files/cinzel-latin-700-normal.woff2', 700),
].join('\n')
const LOGO_CC_LIGHT = `data:image/png;base64,${b64('public/img/carabinieri-logo-light.png')}`
const LOGO_RSRP = `data:image/png;base64,${b64('public/img/rsrp-logo.png')}`

// ------------------------------------------------------------ contenuti
const capitoli = [...SEZIONI_FORMAZIONE]
  .filter((s) => s.area === 'formazione' && !s.contenuto.includes('{{documenti'))
  .sort((a, b) => a.ordine - b.ordine)
const num = (i: number) => String(i + 1).padStart(2, '0')
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function textOf(children: ReactNode): string {
  let s = ''
  Children.forEach(children, (c) => {
    if (typeof c === 'string') s += c
    else if (isValidElement<{ children?: ReactNode }>(c)) s += textOf(c.props.children)
  })
  return s
}

function Gradi() {
  return (
    <div className="gradi">
      {LIVELLI.map((l) => {
        const rs = RANKS_SEED.filter((r) => r.livello === l.id)
        if (!rs.length) return null
        return (
          <div key={l.id} className="gradi-livello">
            <div className="gradi-titolo">
              <span>{l.nome}</span>
            </div>
            <div className="gradi-griglia">
              {rs.map((r) => (
                <div key={r.id} className="grado">
                  <Insegna code={r.insegna} size={66} title={r.nome} />
                  <span>{r.nome}</span>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

const md = (text: string) =>
  renderToStaticMarkup(
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p({ children }) {
          if (textOf(children).trim() === '{{gradi}}') return <Gradi />
          return <p>{children}</p>
        },
      }}
    >
      {text}
    </ReactMarkdown>,
  )

// Titolo + frase introduttiva + tabella restano sulla stessa pagina.
const tieniTabelle = (h: string) => h.replace(/(<h3>(?:(?!<h3>).)*?<\/h3>\s*<p>(?:(?!<\/p>).)*<\/p>\s*<table>[\s\S]*?<\/table>)/g, '<div class="tiene">$1</div>')

const edizione = new Date().toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })

function html(pagine: Record<string, number>) {
  const indice = capitoli
    .map(
      (c, i) => `<a class="voce" href="#${c.slug}">
        <span class="voce-num">${num(i)}</span>
        <span class="voce-titolo">${esc(c.titolo)}</span>
        <span class="voce-punti"></span>
        <span class="voce-pag">${pagine[c.slug] ?? ''}</span>
      </a>`,
    )
    .join('')

  const corpo = capitoli
    .map(
      (c, i) => `<article class="capitolo" id="${c.slug}">
        <header class="cap-testa">
          <span class="cap-sfondo" aria-hidden="true">${num(i)}</span>
          <div class="cap-occhiello">Capitolo ${num(i)}</div>
          <h1>${esc(c.titolo)}</h1>
          <div class="banda"></div>
        </header>
        <div class="testo">${tieniTabelle(md(c.contenuto))}</div>
      </article>`,
    )
    .join('')

  return `<!doctype html><html lang="it"><head><meta charset="utf-8">
<title>Materiale Formativo — Arma dei Carabinieri · Roma Sovrana RP</title>
<style>
${FONTS}
:root{
  --notte-950:#060d1e;--notte-900:#0a152d;--notte-800:#0f1e3d;--notte-700:#182b52;--notte-300:#7d92c4;--notte-200:#a9b8de;--notte-50:#eef2fb;
  --arma-500:#d4203c;--arma-600:#b5142e;--arma-700:#8f0f24;
  --oro-300:#ecd68a;--oro-500:#c9a227;--oro-600:#a6831a;--oro-700:#7d6213;
  --testo:#1d2742;
}
@page{
  size:A4;margin:18mm 18mm 19mm 22mm;
  @top-left{content:"Arma dei Carabinieri · Roma Sovrana RP";font:500 7pt Oswald;letter-spacing:.18em;text-transform:uppercase;color:var(--notte-300);vertical-align:bottom;padding-bottom:4mm}
  @top-right{content:"Materiale formativo";font:500 7pt Oswald;letter-spacing:.18em;text-transform:uppercase;color:var(--arma-600);vertical-align:bottom;padding-bottom:4mm}
  @bottom-right{content:counter(page);font:600 9pt Oswald;color:var(--notte-800);vertical-align:top;padding-top:5mm}
  @bottom-left{content:"Nei Secoli Fedele";font:600 7pt Cinzel;letter-spacing:.2em;color:var(--oro-600);vertical-align:top;padding-top:5.6mm}
}
@page copertina{margin:0;@top-left{content:none}@top-right{content:none}@bottom-left{content:none}@bottom-right{content:none}}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:400 9.5pt/1.55 Inter,sans-serif;color:var(--testo);background:#fff}

/* ---------------- copertina */
.copertina{page:copertina;position:relative;width:210mm;height:296.5mm;overflow:hidden;color:#fff;
  background:radial-gradient(120% 80% at 85% 10%,#1a2f5c 0%,var(--notte-900) 45%,var(--notte-950) 100%)}
.copertina .tricolore{position:absolute;inset:0 0 auto 0;height:3mm;background:linear-gradient(90deg,#1f9d55 0 33.3%,#f4f4f4 33.3% 66.6%,var(--arma-500) 66.6%)}
.copertina .bande{position:absolute;top:3mm;bottom:0;left:16mm;width:9mm;
  background:linear-gradient(90deg,var(--arma-500) 0 3.4mm,transparent 3.4mm 5.6mm,var(--arma-500) 5.6mm 9mm)}
.copertina .filigrana{position:absolute;right:-38mm;bottom:-22mm;width:170mm;opacity:.06}
.copertina .contenuto{position:absolute;left:40mm;right:20mm;top:34mm;bottom:24mm;display:flex;flex-direction:column}
.loghi{display:flex;align-items:center;gap:7mm}
.loghi img{height:27mm;width:auto}
.loghi .sep{width:.3mm;height:20mm;background:rgba(255,255,255,.25)}
.copertina .occhiello{margin-top:30mm;font:700 10.5pt Cinzel;letter-spacing:.42em;color:var(--oro-300)}
.copertina .titolo{margin-top:5mm;font:600 60pt/0.98 Oswald;text-transform:uppercase;letter-spacing:.01em}
.copertina .titolo span{display:block;color:transparent;-webkit-text-stroke:.5mm #fff}
.copertina .filetto{margin-top:9mm;width:34mm;height:1.1mm;background:var(--oro-500)}
.copertina .sottotitolo{margin-top:8mm;max-width:118mm;font:400 12pt/1.6 Inter;color:var(--notte-200)}
.copertina .capitoli{margin-top:auto;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(5,auto);grid-auto-flow:column;gap:2.2mm 8mm;max-width:130mm}
.copertina .capitoli div{display:flex;gap:3mm;font:500 9pt Oswald;letter-spacing:.08em;text-transform:uppercase;color:#dbe3f5}
.copertina .capitoli b{font-weight:600;color:var(--arma-500);min-width:6mm}
.copertina .piede{margin-top:14mm;padding-top:5mm;border-top:.3mm solid rgba(255,255,255,.15);display:flex;justify-content:space-between;align-items:flex-end}
.copertina .motto{font:700 11pt Cinzel;letter-spacing:.3em;color:var(--oro-300)}
.copertina .edizione{font:500 8pt Oswald;letter-spacing:.2em;text-transform:uppercase;color:var(--notte-300);text-align:right;line-height:1.7}

/* ---------------- indice */
.indice{break-before:page}
.occhiello{font:600 8.5pt Oswald;letter-spacing:.3em;text-transform:uppercase;color:var(--arma-600)}
.indice h1{margin-top:2mm;font:600 34pt/1 Oswald;text-transform:uppercase;color:var(--notte-900)}
.indice .banda{margin-top:5mm}
.indice .intro{margin-top:7mm;max-width:140mm;color:#4a5677}
.elenco{margin-top:10mm}
.voce{display:flex;align-items:baseline;gap:5mm;padding:4.2mm 0;border-bottom:.25mm solid #dde3f0;text-decoration:none;color:inherit}
.voce-num{font:600 20pt/1 Oswald;color:var(--arma-500);min-width:12mm}
.voce-titolo{font:500 13pt Oswald;text-transform:uppercase;letter-spacing:.04em;color:var(--notte-900)}
.voce-punti{flex:1;border-bottom:.5mm dotted #b9c3db;transform:translateY(-1.2mm)}
.voce-pag{font:600 12pt Oswald;color:var(--notte-700);min-width:8mm;text-align:right}

/* ---------------- capitoli */
.capitolo{break-before:page}
.cap-testa{position:relative;padding-top:1mm;margin-bottom:6.5mm}
.cap-sfondo{position:absolute;right:0;top:-8mm;font:600 92pt/1 Oswald;color:transparent;-webkit-text-stroke:.35mm #dfe5f2;z-index:-1}
.cap-testa h1{margin-top:2mm;font:600 30pt/1.05 Oswald;text-transform:uppercase;color:var(--notte-900);max-width:140mm}
.cap-occhiello{font:600 8.5pt Oswald;letter-spacing:.3em;text-transform:uppercase;color:var(--arma-600)}
.banda{margin-top:5mm;width:30mm;height:2.6mm;background:linear-gradient(180deg,var(--arma-500) 0 .9mm,transparent .9mm 1.7mm,var(--arma-500) 1.7mm 2.6mm)}

.testo>*+*{margin-top:3.2mm}
.testo p{orphans:3;widows:3}
.testo strong{font-weight:600;color:var(--notte-900)}
.testo em{font-style:italic}
.testo h3{margin-top:6.2mm;display:flex;align-items:center;gap:2.6mm;font:500 13pt/1.25 Oswald;text-transform:uppercase;letter-spacing:.04em;color:var(--notte-800);break-after:avoid}
.testo h3::before{content:"";flex:none;width:2.4mm;height:2.4mm;background:var(--arma-500);transform:rotate(45deg)}
.testo h3+*{margin-top:2.6mm}
.testo ul,.testo ol{padding-left:6mm}
.testo li+li{margin-top:1.3mm}
.testo ul li::marker{color:var(--arma-500)}
.testo ol li::marker{font-weight:700;color:var(--oro-600)}
.testo blockquote{break-inside:avoid;background:var(--notte-50);border-left:1.1mm solid var(--arma-500);padding:3.6mm 5mm;border-radius:0 2mm 2mm 0;color:#26314f}
.testo blockquote p{white-space:pre-line}
.testo blockquote>*+*{margin-top:2mm}
.tiene{break-inside:avoid}
.testo table{width:100%;border-collapse:collapse;font-size:9pt;line-height:1.3;break-inside:avoid}
.testo thead th{background:var(--notte-800);color:#fff;font:500 8pt Oswald;letter-spacing:.14em;text-transform:uppercase;text-align:left;padding:2.2mm 3mm}
.testo tbody td{padding:.8mm 3mm;border-bottom:.25mm solid #e3e8f3}
.testo tbody tr:nth-child(even){background:#f5f7fc}
.testo tbody td:nth-child(odd){font-weight:600;color:var(--arma-600);width:14%}

/* ---------------- gradi */
.gradi{margin:2mm 0 2mm}
.gradi-livello{break-inside:avoid;margin-top:5mm}
.gradi-titolo{display:flex;align-items:center;gap:3mm;margin-bottom:2.5mm}
.gradi-titolo span{background:var(--notte-800);color:#fff;font:500 8pt Oswald;letter-spacing:.2em;text-transform:uppercase;padding:1.2mm 4mm;clip-path:polygon(2mm 0,100% 0,calc(100% - 2mm) 100%,0 100%)}
.gradi-titolo::after{content:"";flex:1;height:.25mm;background:#dbe1ee}
.gradi-griglia{display:grid;grid-template-columns:repeat(6,1fr);gap:2.5mm}
.grado{display:flex;flex-direction:column;align-items:center;gap:1.6mm;padding:2.6mm 1mm 2.2mm;border:.25mm solid #e3e8f3;background:#fafbfe;text-align:center}
.grado span{font:600 7pt/1.25 Inter;color:var(--notte-900)}
</style></head><body>

<section class="copertina">
  <div class="tricolore"></div>
  <div class="bande"></div>
  <img class="filigrana" src="${LOGO_CC_LIGHT}" alt="">
  <div class="contenuto">
    <div class="loghi"><img src="${LOGO_CC_LIGHT}" alt="Carabinieri"><span class="sep"></span><img src="${LOGO_RSRP}" alt="Roma Sovrana RP"></div>
    <div class="occhiello">Arma dei Carabinieri</div>
    <div class="titolo">Materiale <span>Formativo</span></div>
    <div class="filetto"></div>
    <p class="sottotitolo">Tutto quello che un aspirante carabiniere deve sapere: storia, simboli, gradi, reparti, polizia giudiziaria, direttive della Procura e procedure operative.</p>
    <div class="capitoli">${capitoli.map((c, i) => `<div><b>${num(i)}</b>${esc(c.titolo)}</div>`).join('')}</div>
    <div class="piede">
      <div class="motto">Nei Secoli Fedele</div>
      <div class="edizione">Roma Sovrana RP<br>Edizione ${edizione}</div>
    </div>
  </div>
</section>

<section class="indice">
  <div class="occhiello">Formazione</div>
  <h1>Indice</h1>
  <div class="banda"></div>
  <nav class="elenco">${indice}</nav>
</section>

${corpo}
</body></html>`
}

// ------------------------------------------------------------ stampa (due passaggi: il secondo scrive i numeri di pagina nell'indice)
const require = createRequire(import.meta.url)
const { chromium } = require('playwright') as typeof import('playwright')
const tmp = mkdtempSync(join(tmpdir(), 'materiale-'))
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  const stampa = async (pagine: Record<string, number>, out: string) => {
    const file = join(tmp, 'materiale.html')
    writeFileSync(file, html(pagine))
    await page.goto(pathToFileURL(file).href, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
    await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true })
  }
  const bozza = join(tmp, 'bozza.pdf')
  await stampa({}, bozza)
  const testo = execFileSync('pdftotext', ['-layout', bozza, '-'], { encoding: 'utf8' }).split('\f')
  const pagine: Record<string, number> = {}
  capitoli.forEach((c, i) => {
    const idx = testo.findIndex((t) => t.toUpperCase().includes(`CAPITOLO ${num(i)}`))
    if (idx >= 0) pagine[c.slug] = idx + 1
  })
  await stampa(pagine, OUT)
  const totale = testo.length - 1
  console.log(`PDF creato: ${OUT} (${totale} pagine)`, pagine)

  if (PER_IL_SITO) {
    // Copertina per l'anteprima nella pagina "Materiale formativo" (A4 a 96 dpi).
    await page.setViewportSize({ width: 794, height: 1123 })
    await page.locator('.copertina').screenshot({ path: join(ROOT, 'public/img/materiale-copertina.jpg'), type: 'jpeg', quality: 84 })
    const dati = {
      file: '/materiale-formativo.pdf',
      nomeDownload: 'Materiale_Formativo_Carabinieri_RSRP.pdf',
      pagine: totale,
      byte: statSync(OUT).size,
      edizione,
      capitoli: capitoli.map((c) => c.titolo),
    }
    writeFileSync(
      join(ROOT, 'src/data/materialePdf.ts'),
      `// Generato da scripts/gen-materiale-pdf.tsx (npm run gen:pdf): non modificare a mano.\nexport const MATERIALE_PDF = ${JSON.stringify(dati, null, 2)} as const\n`,
    )
    console.log('Aggiornati anche public/img/materiale-copertina.jpg e src/data/materialePdf.ts')
  }
} finally {
  await browser.close()
  rmSync(tmp, { recursive: true, force: true })
}
