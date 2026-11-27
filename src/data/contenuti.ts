// Testi iniziali delle sezioni (materiale formativo e area riservata).
// Sono in formato Markdown e si modificano dal sito con il pulsante "Modifica".
// Codici speciali: {{gradi}} mostra le controspalline, {{documenti:CATEGORIA}} elenca i PDF caricati.
import type { Section } from '../lib/types'

type SeedSection = Omit<Section, 'id' | 'updated_at' | 'updated_by'>

export const SEZIONI_FORMAZIONE: SeedSection[] = [
  {
    slug: 'storia',
    titolo: "Storia dell'Arma",
    icona: 'landmark',
    area: 'formazione',
    livello_min: 0,
    ordine: 10,
    contenuto: `L'**Arma dei Carabinieri** venne fondata il **13 luglio 1814** a Torino da Re **Vittorio Emanuele I** di Savoia, dapprima come *Corpo dei Carabinieri Reali* e poi come *Arma dei Carabinieri Reali*.

È una delle forze di polizia italiane, con **competenza generale** e in **servizio permanente di pubblica sicurezza**. Allo stesso tempo è parte delle **Forze Armate** italiane: dal 2000 ha il rango di forza armata autonoma.

- Dipende dal **Ministero della Difesa**, con dipendenza funzionale dal **Ministero dell'Interno** per i compiti di ordine e sicurezza pubblica.
- Svolge compiti di **polizia militare** sulle altre tre forze armate, in Patria e all'estero.
- Al vertice vi è un **Comandante Generale** con il grado di Generale di Corpo d'Armata.

> **Il motto dell'Arma**
>
> *Nei Secoli Fedele* (italiano) — *Semper Fidelis* (latino)

### Perché è importante conoscerla
Chi indossa la divisa rappresenta oltre due secoli di storia. Anche in roleplay, conoscere le origini dell'Arma aiuta a interpretare il proprio personaggio con rispetto e credibilità.`,
  },
  {
    slug: 'simboli',
    titolo: 'Simboli e tradizioni',
    icona: 'flame',
    area: 'formazione',
    livello_min: 0,
    ordine: 20,
    contenuto: `### La Fiamma
Il simbolo dell'Arma è la **granata con la fiamma**: una bomba a mano sormontata da una fiamma ardente. Rappresenta lo spirito di sacrificio e l'ardore con cui ogni carabiniere svolge il proprio dovere. Si trova sul copricapo, sulla divisa e su tutti i mezzi.

### La Virgo Fidelis
La **Virgo Fidelis** è la patrona dell'Arma. Si celebra il **21 novembre**, giorno in cui si ricordano anche i caduti dell'Arma e la battaglia di Culqualber (1941).

### La Festa dell'Arma
Il **5 giugno** si celebra la Festa dell'Arma dei Carabinieri, con la consegna delle ricompense ai militari che si sono distinti.

### La Grande Uniforme Speciale
È la divisa storica con la **lucerna** (il cappello a due punte con il pennacchio rosso e blu), la giubba nera con gli alamari argentati e i pantaloni con la **doppia banda rossa**. Viene indossata nelle cerimonie più importanti.

### Le bande rosse
Le bande rosse sui pantaloni sono il segno distintivo dei carabinieri: per questo nei colori del sito trovi sempre il **blu notte** e il **rosso**.`,
  },
  {
    slug: 'gradi',
    titolo: 'Gradi',
    icona: 'chevrons-up',
    area: 'formazione',
    livello_min: 0,
    ordine: 30,
    contenuto: `I gradi si portano sulle **controspalline** della divisa. Imparare a riconoscerli è fondamentale: in servizio ci si rivolge sempre ai superiori con il loro grado (es. *"Signorsì, Maresciallo"*).

{{gradi}}

### Come si legge la gerarchia
- **Carabinieri e Appuntati** — galloni rossi a "V".
- **Sovrintendenti (Brigadieri)** — galloni argentati.
- **Ispettori (Marescialli e Luogotenenti)** — barrette argentate e stelle su riquadro.
- **Ufficiali inferiori** — stelle a cinque punte (da 1 a 3).
- **Ufficiali superiori** — stelle con la torre.
- **Generali** — stelle con la greca argentata.`,
  },
  {
    slug: 'salvo-dacquisto',
    titolo: "Salvo D'Acquisto",
    icona: 'medal',
    area: 'formazione',
    livello_min: 0,
    ordine: 40,
    contenuto: `**Salvo D'Acquisto** è stato un vicebrigadiere dei Carabinieri che si è sacrificato per salvare un gruppo di civili durante un rastrellamento delle truppe tedesche nel corso della Seconda Guerra Mondiale.

Il **22 settembre 1943**, durante un'esplorazione di case abbandonate, una bomba a mano scoppiò uccidendo due soldati tedeschi e ferendone altri due. Vennero scelte a caso e rastrellate **22 persone** fra gli abitanti della zona. Gli ostaggi furono portati vicino alla **Torre di Palidoro** e costretti a scavare le proprie fosse: al termine dell'operazione sarebbe avvenuta la fucilazione.

Fu in quel momento che Salvo D'Acquisto chiese di poter parlare privatamente con l'ufficiale tedesco presente sul posto, servendosi di un interprete. Al termine della conversazione **i prigionieri vennero liberati** e il vicebrigadiere restò da solo nella fossa.

> L'autoaccusa di Salvo D'Acquisto è stata considerata un grande atto di eroismo, che ha valso al carabiniere ventiduenne la **Medaglia d'Oro al Valor Militare**.

### Altri esempi da ricordare
- **Carlo Alberto dalla Chiesa** — Generale dell'Arma, protagonista della lotta al terrorismo e alla mafia, ucciso a Palermo nel 1982.
- **I caduti di Nassiriya** (2003) — 12 carabinieri morti in missione di pace in Iraq.`,
  },
  {
    slug: 'reparti',
    titolo: 'I reparti',
    icona: 'shield',
    area: 'formazione',
    livello_min: 0,
    ordine: 50,
    contenuto: `### N.O.R.M. — Nucleo Operativo e Radiomobile
Il Nucleo Operativo e Radiomobile è un organo del Comando di reparto territoriale (o compagnia) che assicura il **pronto intervento 24 ore su 24** e l'attività info-investigativa. Le autovetture in dotazione all'aliquota radiomobile sono dette ufficialmente **autoradio** e, in gergo, **gazzelle**, per via del tradizionale distintivo sulle fiancate.

*Su Roma Sovrana RP le pattuglie del Radiomobile si identificano in radio con la sigla **PMZ** seguita dal numero (es. PMZ 11, PMZ 13).*

### R.O.S. — Raggruppamento Operativo Speciale
Il ROS è l'**organo investigativo d'élite** dell'Arma, l'unico con competenza centralizzata sulla **criminalità organizzata** e sul **terrorismo**.
- Un'operazione recente che ricordiamo è l'**arresto di Matteo Messina Denaro**, compiuto dal ROS insieme al GIS.
- **Capitano Ultimo** è noto per aver eseguito, a capo dell'unità Crimor del ROS, l'arresto del capo di Cosa Nostra **Totò Riina** il 15 gennaio 1993.

### G.I.S. — Gruppo di Intervento Speciale
Il GIS è un reparto d'élite dell'Arma, qualificato come **Forza Speciale (Tier 1)** delle Forze Armate italiane. Ha una duplice natura: nato nel **1978** come unità d'élite delle Forze dell'Ordine (le "teste di cuoio"), dal 2000 opera anche in teatri di guerra (Balcani, Afghanistan, Iraq, Corno d'Africa) e nelle sedi diplomatiche più a rischio. Dal 2004 è validato come unità delle forze speciali italiane.

### N.A.S. — Nucleo Antisofisticazioni e Sanità
I NAS controllano **igiene e sicurezza alimentare**: ristoranti, bar, supermercati e produttori. Sono il reparto che verifica che le attività abbiano l'**attestato HACCP** in regola (lo trovi nei Listini).

### 1° Reggimento Carabinieri Paracadutisti "Tuscania"
Reparto di fanteria paracadutista dell'Arma, impiegato in missioni all'estero e in operazioni ad alto rischio.

### Reggimento Corazzieri
La guardia d'onore del **Presidente della Repubblica**, riconoscibile per l'altezza dei militari e l'elmo con la criniera.

### Carabinieri Forestali
Tutelano **ambiente, boschi e animali**: incendi boschivi, bracconaggio, discariche abusive.`,
  },
  {
    slug: 'polizia-giudiziaria',
    titolo: 'La Polizia Giudiziaria',
    icona: 'scale',
    area: 'formazione',
    livello_min: 0,
    ordine: 60,
    contenuto: `A norma dell'**art. 55 del Codice di Procedura Penale**, la polizia giudiziaria deve, anche di propria iniziativa:

1. **Prendere notizia dei reati.**
2. **Impedire che i reati vengano portati a conseguenze ulteriori**, ricercandone gli autori.
3. **Compiere gli atti necessari per assicurare le fonti di prova**, raccogliendo tutto quello che possa servire per l'applicazione del codice penale.
4. **Svolgere ogni indagine e attività disposta o delegata dall'autorità giudiziaria.**

### In pratica, in servizio
- Se assisti a un reato **devi intervenire**: non è una scelta.
- Prima di tutto **metti in sicurezza** le persone e la scena.
- **Raccogli le prove**: testimonianze, oggetti, video, targhe.
- Al termine **redigi il verbale** nell'area riservata, indicando i reati contestati.`,
  },
  {
    slug: 'direttive-procura',
    titolo: 'Direttive della Procura',
    icona: 'gavel',
    area: 'formazione',
    livello_min: 0,
    ordine: 70,
    contenuto: `### Posto di blocco e posto di controllo
- **Posto di controllo**: viene solitamente effettuato da una pattuglia parcheggiata al margine della carreggiata. I veicoli vengono fermati a campione.
- **Posto di blocco**: consiste nello **sbarramento materiale** della corsia o della carreggiata con auto di servizio o transenne. Nessuno passa senza essere controllato.

### Perquisizioni
Un soggetto **si può perquisire solo se è mascherato o in flagranza di reato**.
> Attenzione: alcuni reati del Codice Penale riportano la nota *"Perquisizione vietata con solo questo reato"* (es. oltraggio a pubblico ufficiale, procurato allarme). Controlla sempre i Listini.

### Cos'è la flagranza di reato?
Indica il caso in cui un soggetto viene **sorpreso nell'atto di commettere un reato**.

### Cos'è la quasi flagranza?
Indica i casi in cui un soggetto viene sorpreso **nei momenti successivi** alla commissione di un reato, con **tracce o indizi** dai quali traspaia la commissione del reato (es. inseguito subito dopo una rapina, con la refurtiva addosso).

### Cos'è la flagranza differita?
Indica i casi in cui un soggetto viene sorpreso a commettere un reato tramite la **visione di videoregistrazioni** (GoPro, telecamere).

### Stato di fermo e arresto
- **Arresto**: è il momento in cui viene formalizzata l'accusa di un soggetto che è stato precedentemente **colto in flagranza** di reato.
- **Stato di fermo**: quando un soggetto **non** viene colto in flagranza, ma si presume che abbia commesso un reato oppure detenga il corpo di un reato, lo si trasferisce in caserma per accertamenti. **Lo stato di fermo può durare fino a 24 ore.**`,
  },
  {
    slug: 'procedure',
    titolo: 'Procedure operative',
    icona: 'list-checks',
    area: 'formazione',
    livello_min: 0,
    ordine: 80,
    contenuto: `### Controllo di un veicolo, passo per passo
1. **Comunica in radio** il controllo: PMZ, posizione, targa e modello del veicolo.
2. Accendi i **lampeggianti** e fai accostare il veicolo in un punto sicuro.
3. Parcheggia l'auto di servizio **dietro e leggermente sfalsata** rispetto al veicolo fermato.
4. Avvicinati dal lato del conducente; il collega copre dal lato passeggero.
5. Saluta e presentati: *"Buongiorno, Carabinieri. Patente e libretto, prego."*
6. Verifica **documenti, assicurazione e revisione**. Controlla se la persona è ricercata.
7. Contesta eventuali infrazioni consultando il **Codice della Strada** nei Listini.
8. Concludi con cortesia e comunica in radio la fine del controllo.

### Arresto e lettura dei diritti
Al momento dell'arresto comunica sempre al soggetto:
> *"Lei è in stato di arresto per [reato]. Ha il diritto di rimanere in silenzio, ha diritto a un avvocato e, se non può permetterselo, gliene verrà assegnato uno d'ufficio."*

Poi: ammanettare, perquisire (se consentito), trasportare in caserma, **redigere il verbale** con il calcolatore sanzioni.

### Uso progressivo della forza
La forza si usa **solo se necessaria** e sempre in modo proporzionato alla minaccia:
1. **Presenza** — la divisa e la pattuglia scoraggiano già molti comportamenti.
2. **Comandi verbali** — ordini chiari e decisi.
3. **Contatto fisico** — prese e tecniche di immobilizzazione.
4. **Strumenti non letali** — manganello, spray, taser.
5. **Arma da fuoco** — solo in caso di pericolo **attuale** per la vita propria o altrui.

### Inseguimenti
- Comunica subito in radio direzione, veicolo e numero di occupanti.
- La **sicurezza dei civili** viene prima della cattura.
- Una sola pattuglia guida l'inseguimento, le altre supportano e chiudono le vie di fuga.
- Se il rischio diventa eccessivo la Centrale può ordinare di **interrompere** l'inseguimento.`,
  },
  {
    slug: 'comunicazioni-radio',
    titolo: 'Comunicazioni radio',
    icona: 'radio',
    area: 'formazione',
    livello_min: 0,
    ordine: 90,
    contenuto: `In radio si parla **poco, chiaro e in ordine**. Prima chi chiama, poi chi viene chiamato, poi il messaggio.

### Struttura di una chiamata
> **PMZ 13:** *"Centrale da PMZ 13."*
> **Centrale:** *"Avanti PMZ 13."*
> **PMZ 13:** *"Controllo veicolo in via del Corso, Fiat Panda grigia targa Roma-Ancona-123."*
> **Centrale:** *"Ricevuto PMZ 13."*

### Nominativi
Ogni pattuglia usa il nominativo della propria **PMZ**, scelta quando prendi servizio nell'area riservata (es. *PMZ 11, PMZ 13, PMZ 15*).

Chi è di servizio **al desk in caserma** prende servizio sul canale **COMANDO** e risponde in radio come *"Comando"* (es. *"PMZ 13 da Comando, avanti"*).

### Alfabeto fonetico italiano
Per scandire targhe e nomi si usa l'alfabeto fonetico:

| Lettera | Parola | Lettera | Parola |
|---|---|---|---|
| A | Ancona | N | Napoli |
| B | Bologna | O | Otranto |
| C | Como | P | Palermo |
| D | Domodossola | Q | Quarto |
| E | Empoli | R | Roma |
| F | Firenze | S | Savona |
| G | Genova | T | Torino |
| H | Hotel | U | Udine |
| I | Imola | V | Venezia |
| J | Jolly | W | Washington |
| K | Kappa | X | Xilofono |
| L | Livorno | Y | York |
| M | Milano | Z | Zara |

### Regole d'oro
- Non occupare il canale con chiacchiere.
- Aspetta che l'altro abbia finito prima di parlare.
- I codici radio interni li trovi nell'**area riservata**.`,
  },
  {
    slug: 'documenti-formativi',
    titolo: 'Documenti da scaricare',
    icona: 'file-down',
    area: 'formazione',
    livello_min: 0,
    ordine: 100,
    contenuto: `Qui trovi i PDF del materiale formativo caricati dal Comando.

{{documenti:materiale}}`,
  },
]

export const SEZIONI_RISERVATE: SeedSection[] = [
  {
    slug: 'regolamento-interno',
    titolo: 'Regolamento interno',
    icona: 'book-open',
    area: 'riservata',
    livello_min: 1,
    ordine: 10,
    contenuto: `### 1. Comportamento
1.1 Ogni militare rappresenta l'Arma: in servizio si mantiene un comportamento **serio, rispettoso e professionale**.
1.2 È vietato l'uso della divisa e dei mezzi di servizio per scopi personali.
1.3 Il rispetto della **catena di comando** è obbligatorio: gli ordini si eseguono, eventuali contestazioni si fanno dopo, in privato.

### 2. Servizio
2.1 Il servizio inizia **solo** dopo aver premuto *Prendi servizio* nell'area riservata e scelto la propria PMZ.
2.2 A fine turno è obbligatorio **chiudere il servizio**. I servizi dimenticati aperti vengono chiusi d'ufficio e possono comportare un richiamo.
2.3 Ogni militare deve garantire il **monte ore minimo settimanale** stabilito dal Comando.

### 3. Divisa ed equipaggiamento
3.1 In servizio si indossa sempre la divisa prevista per il proprio reparto.
3.2 L'equipaggiamento si ritira e si riconsegna in **armeria**.

### 4. Provvedimenti disciplinari
4.1 I **richiami** possono essere assegnati dai Marescialli in su.
4.2 Tre richiami in 30 giorni comportano la valutazione della posizione da parte degli Ufficiali.
4.3 Gli **encomi** premiano i militari che si distinguono in servizio.

*Il testo è un modello: il Comando può modificarlo con il pulsante "Modifica".*`,
  },
  {
    slug: 'direttive',
    titolo: 'Direttive del Comando',
    icona: 'scroll-text',
    area: 'riservata',
    livello_min: 1,
    ordine: 20,
    contenuto: `### Direttiva n. 1 — Controlli stradali
Durante i controlli stradali la pattuglia deve essere composta da **almeno due militari**. Il capopattuglia è il più alto in grado.

### Direttiva n. 2 — Uso delle armi
L'arma d'ordinanza si estrae solo in presenza di un **pericolo concreto**. Ogni utilizzo dell'arma va riportato nel verbale.

### Direttiva n. 3 — Arresti
Ogni arresto deve essere registrato con un **verbale** nell'area riservata entro la fine del turno.

### Direttiva n. 4 — Rapporti con le altre forze
In caso di operazioni congiunte con Polizia di Stato o Guardia di Finanza si coordina il militare più alto in grado presente.

I PDF ufficiali delle direttive si trovano in **Documenti → Direttive**.`,
  },
  {
    slug: 'radio',
    titolo: 'Radio e frequenze',
    icona: 'radio',
    area: 'riservata',
    livello_min: 1,
    ordine: 30,
    contenuto: `| Canale | Uso |
|---|---|
| **1** | Centrale Operativa — comunicazioni generali |
| **2** | Pattuglie PMZ — coordinamento sul territorio |
| **3** | Operazioni e servizi speciali |
| **4** | Interforze (Polizia di Stato, Guardia di Finanza) |
| **5** | Emergenze sanitarie e Vigili del Fuoco |

### Regole
- In servizio la radio va **sempre accesa** sul canale 1 o 2.
- Il canale 3 si usa solo su disposizione di un superiore.
- Non diffondere le frequenze all'esterno della fazione.`,
  },
  {
    slug: 'codici-radio',
    titolo: 'Codici radio',
    icona: 'hash',
    area: 'riservata',
    livello_min: 1,
    ordine: 40,
    contenuto: `### Codici di priorità
| Codice | Significato |
|---|---|
| **Codice 1** | Intervento non urgente, senza sirena |
| **Codice 2** | Intervento urgente, lampeggianti accesi |
| **Codice 3** | Emergenza: lampeggianti e sirena |

### Codici 10
| Codice | Significato |
|---|---|
| 10-4 | Ricevuto |
| 10-6 | Occupato |
| 10-7 | Fuori servizio |
| 10-8 | In servizio / disponibile |
| 10-9 | Ripetere |
| 10-15 | Soggetto in custodia |
| 10-20 | Posizione |
| 10-32 | Soggetto armato |
| 10-38 | Controllo veicolo |
| 10-50 | Incidente stradale |
| 10-71 | Richiesta supporto |
| 10-80 | Inseguimento in corso |
| 10-99 | Militare in pericolo — tutte le unità |`,
  },
  {
    slug: 'dove-trovare',
    titolo: 'Dove trovare le cose',
    icona: 'map-pin',
    area: 'riservata',
    livello_min: 1,
    ordine: 50,
    contenuto: `| Luogo | Cosa trovi |
|---|---|
| **Caserma — Comando Provinciale** | Spogliatoio, armeria, celle, sala interrogatori |
| **Armeria** | Ritiro e riconsegna armi ed equipaggiamento |
| **Autoparco** | Ritiro dei veicoli di servizio |
| **Deposito sequestri** | Veicoli e oggetti sotto sequestro |
| **Ospedale** | Accompagnamento feriti e arrestati da medicare |
| **Tribunale** | Udienze e consegna atti |

*Aggiungi qui le coordinate o le foto della mappa del server con il pulsante "Modifica".*`,
  },
  {
    slug: 'armeria',
    titolo: 'Armeria',
    icona: 'crosshair',
    area: 'riservata',
    livello_min: 1,
    ordine: 60,
    contenuto: `| Equipaggiamento | Grado minimo | Note |
|---|---|---|
| Manette, torcia, radio | Allievo Carabiniere | Dotazione base |
| Manganello | Carabiniere | Strumento non letale |
| Taser | Carabiniere Scelto | Da usare prima dell'arma da fuoco |
| Pistola d'ordinanza (Beretta 92FS) | Carabiniere | Arma di servizio standard |
| Fucile a pompa | Brigadiere | Solo su autorizzazione |
| Carabina (Beretta ARX160) | Maresciallo | Operazioni ad alto rischio |

### Come funziona
1. Ritira l'equipaggiamento in armeria **a inizio turno**.
2. Verifica che le munizioni siano complete.
3. A fine turno **riconsegna tutto**: non si esce dalla caserma con le armi fuori servizio.

### Uso
Ogni arma si usa secondo il principio dell'**uso progressivo della forza** (vedi Materiale formativo → Procedure operative).`,
  },
  {
    slug: 'autoparco',
    titolo: 'Autoparco',
    icona: 'car',
    area: 'riservata',
    livello_min: 1,
    ordine: 70,
    contenuto: `| Veicolo | Uso | Grado minimo |
|---|---|---|
| **Alfa Romeo Giulia** (gazzella) | Pattuglia Radiomobile | Carabiniere |
| **Alfa Romeo Tonale** | Pattuglia Radiomobile | Carabiniere |
| **Fiat Grande Punto** | Servizi di Stazione | Allievo Carabiniere |
| **Jeep Renegade** | Pattuglia territorio | Carabiniere Scelto |
| **Land Rover Defender** | Fuoristrada / operazioni | Brigadiere |
| **BMW R1250 RT** | Moto — controlli stradali | Appuntato |
| **Fiat Ducato** | Trasporto detenuti | Brigadiere |
| **Auto civetta** | Servizi in borghese | Maresciallo |

### Regole
- Lampeggianti e sirena solo per **Codice 2 e 3**.
- Il veicolo va **riconsegnato all'autoparco** a fine turno.
- Danni ai mezzi vanno segnalati al superiore.`,
  },
  {
    slug: 'manuale-graduati',
    titolo: 'Manuale per i graduati',
    icona: 'clipboard-list',
    area: 'riservata',
    livello_min: 2,
    ordine: 80,
    contenuto: `*Sezione visibile dai Brigadieri in su.*

### Controllo del personale
- Ogni settimana controlla in **Personale** le ore di servizio dei militari: chi è sotto il minimo appare in rosso.
- Verifica che nessuno lasci il servizio aperto a fine turno.

### Candidature
- Leggi le candidature nella sezione **Candidature** e lascia un voto con una nota.
- Puoi spostare una candidatura in *In valutazione* o *Colloquio*; l'esito finale lo decidono gli Ufficiali.

### Prenotazioni
- Controlla le nuove prenotazioni, conferma l'appuntamento e contatta il cittadino su Discord.`,
  },
  {
    slug: 'protocollo-ufficiali',
    titolo: 'Protocollo Ufficiali',
    icona: 'shield-check',
    area: 'riservata',
    livello_min: 4,
    ordine: 90,
    contenuto: `*Sezione visibile dagli Ufficiali in su.*

### Arruolamenti
1. Una candidatura accettata si arruola dal pulsante **Arruola**: il sistema crea l'account come Allievo Carabiniere.
2. Comunica al nuovo militare email e password, e chiedigli di cambiarla dal Tesserino.

### Promozioni
- Le promozioni si fanno da **Personale → Modifica**. Puoi assegnare gradi fino a quello sotto il tuo.
- Ogni promozione viene registrata nel registro attività.

### Contenuti
- Gli Ufficiali possono modificare listini, sezioni, comunicati e caricare documenti.`,
  },
]
