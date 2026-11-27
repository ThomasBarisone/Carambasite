# Carabinieri — Roma Sovrana RP

Sito ufficiale della fazione **Carabinieri** del server roleplay **Roma Sovrana RP (RSRP)**: sito pubblico per i cittadini e **Area Riservata** per i militari, con permessi in base al grado.

> Fazione roleplay — non affiliata all'Arma dei Carabinieri né ad alcun ente reale.

---

## Cosa c'è nel sito

### Sito pubblico
| Pagina | Contenuto |
|---|---|
| **Home** | Copertina animata con i loghi, servizi, chi siamo, comunicati del Comando, reparti, ricercati, galleria, invito al bando e **gerarchia in fondo** (generata dagli account) |
| **Prenotazioni** | Colloqui, denunce/querele, rilascio attestati al Comando, ritiro veicoli. Arrivano nell'area riservata |
| **Listini** | Codice Penale (61 voci), Codice della Strada (27 voci) e Attestati (HACCP, Porto d'armi uso caccia, SCIA) con ricerca e filtri |
| **Bando** | Candidatura OOC + IC; il candidato riceve un **codice pratica** per seguirne lo stato |
| **Materiale formativo** | 10 capitoli (storia, simboli, gradi, Salvo D'Acquisto, reparti, polizia giudiziaria, direttive della Procura, procedure, radio, PDF scaricabili) |
| **Ricercati** | Lista pubblica dei ricercati e dei catturati |

### Area Riservata — cosa vede ogni livello
| Livello | Gradi | In più rispetto al livello sotto |
|---|---|---|
| **1 · Carabinieri** | da Allievo Carabiniere ad App. Scelto Q.S. | Dashboard con **contatori**, **Prendi servizio** sul canale **COMANDO** (desk) o su una **PMZ** e conteggio ore settimanali, sezioni (regolamento, direttive, radio, codici, dove trovare le cose, armeria, autoparco), documenti, **calcolatore sanzioni**, **verbali**, bacheca, rubrica. Il **tesserino** da Carabiniere in su (l'Allievo non ha ancora la matricola) |
| **2 · Brigadieri** | da Vice Brigadiere ad Allievo Maresciallo | Tutto il menu **Comando**: **personale** (ore, servizio), **candidature** (voto e note), **prenotazioni**, **ricercati**; manuale graduati |
| **3 · Ispettori** | da Maresciallo a Luogotenente C.S. | **Richiami ed encomi** (dai Marescialli in su), chiusura d'ufficio dei servizi |
| **4 · Ufficiali** | da Sottotenente a Colonnello | Accetta/respinge candidature e **Arruola**, **crea account** e promuove (fino al grado sotto il proprio), menu **Contenuti** (listini, comunicati, sito, materiale formativo), modifica le sezioni, **carica documenti**. Il **Colonnello** (grado più alto degli Ufficiali) vede anche il menu **Amministrazione** |
| **Amministrazione** | dal Colonnello in su | **Gradi** (nomi e insegne), **canali di servizio (COMANDO e PMZ)**, **sezioni** (anche nuove), **impostazioni** (bando, ore minime, Discord), **registro attività**, **statistiche** |
| **5 · Generali** | Gen. di Brigata, Gen. di Divisione, Comandante Generale | Tutto il resto: sospende, espelle e **cancella** account, nomina gli **Editor**, aggiunge/elimina gradi e ne cambia livello e ordine |

- **Editor**: un militare di qualsiasi grado che un Generale autorizza a modificare i contenuti e caricare documenti (senza poter toccare gli account).
- Regola generale: **nessuno può modificare un militare di grado uguale o superiore al proprio**.
- I permessi sono controllati **dal database** (Row Level Security), non solo nascosti nella grafica.

---

## 1. Provare il sito sul tuo computer (anteprima)

Serve [Node.js](https://nodejs.org) 20 o superiore.

```bash
npm install
npm run dev
```

Apri http://localhost:5173. Senza Supabase configurato il sito parte in **modalità anteprima**: i dati restano nel browser e puoi entrare con gli account di prova (password `demo1234`):

| Ruolo | Email |
|---|---|
| Comandante Generale | `comandante@demo.it` |
| Generale | `generale@demo.it` |
| Ufficiale (Capitano) | `ufficiale@demo.it` |
| Ispettore (Maresciallo) | `ispettore@demo.it` |
| Brigadiere | `brigadiere@demo.it` |
| Carabiniere | `carabiniere@demo.it` |

---

## 2. Metterlo online (gratis) — circa 15 minuti

### Passo 1 — Database su Supabase
1. Crea un account su **[supabase.com](https://supabase.com)** → **New project** (regione consigliata: *Central EU / Frankfurt*). Annota la password del database.
2. Apri **SQL Editor** → **New query**, incolla **tutto** il contenuto di [`supabase/setup_completo.sql`](supabase/setup_completo.sql) e premi **Run**. Crea tabelle, permessi, gradi, PMZ, listini e testi iniziali (si può rilanciare senza danni).
3. Crea gli account da **Comandante Generale** (il grado più alto) con una nuova query, una riga per ogni account (sostituisci i dati):
   ```sql
   select public.setup_comandante('nome.cognome@rsrp.it', 'password', 'Nome', 'Cognome');
   ```
   L'email può essere inventata: non viene mai inviata nessuna mail. **Non scrivere mai le password nei file del repository**: è pubblico. Rilanciando la riga con la stessa email si cambiano password e nome.
4. **Authentication → Sign In / Providers → Email**: disattiva **"Allow new users to sign up"**. Così gli account li create solo voi dal sito. (Anche se qualcuno si registrasse, senza profilo non vedrebbe nulla.)
5. **Project Settings → API** (nelle versioni più recenti: *Data API* per l'URL e *API Keys* per la chiave): copia **Project URL** e la chiave **anon / public** (non usare mai la chiave *service_role*).

### Passo 2 — Pubblicazione su Vercel
1. Crea un account su **[vercel.com](https://vercel.com)** collegandoti con GitHub.
2. **Add New → Project** → importa questo repository. Il framework (*Vite*) viene riconosciuto da solo.
3. In **Environment Variables** aggiungi:
   | Nome | Valore |
   |---|---|
   | `VITE_SUPABASE_URL` | il Project URL di Supabase |
   | `VITE_SUPABASE_ANON_KEY` | la chiave anon / public |
4. **Deploy**. Dopo un minuto il sito è online (puoi collegare anche un dominio tuo).

> In alternativa funziona anche **Netlify** (il file `public/_redirects` è già pronto).

### Passo 3 — Primo accesso
Vai su **Area Riservata**, entra con l'account da Comandante e:
- **Personale → Nuovo account** per creare gli account dei militari (il sito propone email e password da consegnare);
- **Impostazioni** per aprire/chiudere il bando, scegliere le ore minime settimanali e il link Discord;
- **Sito pubblico** per caricare screenshot in gioco nella copertina e nella galleria;
- **Documenti** per caricare i PDF (codice penale, direttive, materiale formativo — spunta *pubblico* se deve vederlo chiunque).

### (Facoltativo) Notifiche su Discord
1. Su Discord: impostazioni del canale → **Integrazioni → Webhook → Nuovo webhook** → copia l'URL.
2. Su Supabase: **Database → Extensions** → attiva **pg_net** (se non è già attivo).
3. Nel sito: **Amministrazione → Impostazioni → Notifiche Discord** → incolla l'URL e salva.

Ad ogni nuova candidatura o prenotazione arriverà un messaggio nel canale.

---

## Domande frequenti

**Come funzionano le ore di servizio?** Il militare preme *Prendi servizio*, sceglie la PMZ e il timer parte. Le ore si sommano nella settimana e si **azzerano ogni lunedì alle 00:00** (ora italiana). Dai Brigadieri in su si vedono le ore di tutti; chi è sotto il minimo appare in rosso.

**Ho dimenticato la password del Comandante.** Rilancia nel SQL Editor `select public.setup_comandante(...)` con la stessa email e una nuova password.

**Il sito è lento dopo giorni di inattività.** Il piano gratuito di Supabase mette in pausa il progetto dopo 7 giorni senza visite: basta riattivarlo dalla dashboard di Supabase.

**Come cambio i gradi, le PMZ o aggiungo una sezione?** Dal Colonnello in su: *Amministrazione → Gradi / Unità PMZ / Sezioni*. Per le sezioni scegli chi può vederle (es. "Ufficiali in su").

**Come modifico i testi?** Ogni sezione e ogni capitolo del materiale formativo ha il pulsante **Modifica** (formato Markdown con anteprima). Codici speciali: `{{gradi}}` mostra le controspalline, `{{documenti:materiale}}` elenca i PDF di una categoria.

---

## Struttura del progetto

```
src/
  pages/public/     pagine del sito pubblico
  pages/area/       area riservata
  pages/admin/      pagine dell'Amministrazione (dal Colonnello in su)
  components/       grafica condivisa (insegne di grado, markdown, grafici…)
  lib/              dati: Supabase, modalità anteprima, permessi
  data/             dati iniziali (gradi, PMZ, listini, testi)
supabase/
  setup_completo.sql   file unico da incollare in Supabase
  01_schema.sql        tabelle, permessi e funzioni
  02_dati_iniziali.sql dati iniziali (generato con `npm run gen:sql`)
public/img/          loghi Carabinieri e RSRP
```

Comandi utili: `npm run dev` (sviluppo), `npm run build` (versione di produzione), `npm run gen:sql` (rigenera gli SQL dai dati in `src/data`), `npm run gen:pdf` (rigenera il PDF del Materiale Formativo scaricabile dal sito, `public/materiale-formativo.pdf`, partendo dai testi in `src/data/contenuti.ts`; serve Playwright con Chromium).
