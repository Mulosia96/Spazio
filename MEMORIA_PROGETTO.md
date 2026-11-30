# Memoria del progetto Spazio

File di continuità per annotare decisioni, modifiche, verifiche, risultati e problemi relativi **solo all'app Spazio**. Aggiornare questa memoria a ogni sessione di lavoro, mantenendo gli esiti verificabili e distinguendo ciò che è stato fatto da ciò che resta da fare.

## Progetto

- **Nome:** Spazio
- **Tipo:** applicazione web personale in italiano per appunti, calendario, attività, registrazioni e trascrizioni.
- **Repository:** https://github.com/Mulosia96/Spazio
- **Visibilità:** privato
- **Branch principale:** `main`
- **Pubblicazione esistente:** Cloudflare Workers; indirizzo e istruzioni sono nel README.
- **Archiviazione:** l'app conserva i dati nel browser del dispositivo. Il README descrive esportazione e importazione per trasferirli.
- **Ambito:** questo repository contiene Spazio. L'app Android Forma è un progetto diverso e non va aggiunta qui.

## Contenuto del repository

- Sorgenti principali nella root: HTML, JavaScript, CSS, icona, manifest e pagina privacy.
- `Documento-progetto-app-personale.md` e `README.md` con descrizione, funzioni, limiti e istruzioni operative.
- `pacchetto-worker/`: configurazione di deploy Cloudflare e copia pubblicabile dell'app in `public/`.
- `pubblicazione/`: bundle di pubblicazione alternativo, con sorgenti e istruzioni.
- Archivi ZIP del pacchetto Cloudflare e Worker.
- `.gitignore`: esclude cache Wrangler, dipendenze locali, file ambiente e log.
- Cache locale `.wrangler`, credenziali, file ambiente e `node_modules` non sono stati caricati.

## Registro delle attività

### 2026-11-30 — Creazione e popolamento del repository

**Obiettivo:** raccogliere su GitHub tutti i file di Spazio, senza includere file di Forma o cache e credenziali locali.

**Modifiche effettuate**
- Creato il repository privato `Mulosia96/Spazio` con branch `main`.
- Caricati i sorgenti principali, README, documento di progetto, icona, pagina privacy, manifest, service worker e pacchetti ZIP.
- Aggiunta la configurazione Cloudflare Worker e la relativa cartella `public/`.
- Aggiunto il bundle `pubblicazione/`, incluse le istruzioni e i file di sincronizzazione.
- Aggiunto `.gitignore` per impedire il caricamento futuro di cache e file locali sensibili.
- Aggiornato `README.md` con un collegamento diretto a questa memoria, così resta facile da trovare nelle sessioni future.

**Esito:** i commit di caricamento sono comparsi nella pagina del repository e le cartelle `pacchetto-worker` e `pubblicazione` risultano presenti. La visibilità privata è stata verificata.

**Problemi e soluzione**
- Il controllo iniziale di GitHub CLI ha segnalato una credenziale non valida. L'accesso è stato completato dall'utente nel browser e il caricamento è proseguito dall'interfaccia GitHub.
- I caricamenti multipli hanno richiesto l'attesa della schermata GitHub “Processing your files…”. Entrambi si sono conclusi con i rispettivi commit.

**Verifiche e limiti**
- Verificata nella pagina GitHub la presenza della root e delle due cartelle di distribuzione.
- Non è stata eseguita una build o una suite di test: l'attività era il trasferimento e la verifica dei file nel repository.
- Il repository Git locale della cartella sorgente non è stato modificato né collegato a questo remote durante questa operazione. Per ora la copia su GitHub è quella caricata dall'interfaccia web.
- Nessuna cache `.wrangler` o file di credenziali è stata caricata deliberatamente.

## Stato per la prossima sessione

- Repository privato popolato; usare `main` come branch di riferimento.
- Prima di modificare Spazio, leggere `README.md`, `Documento-progetto-app-personale.md` e questo file.
- Dopo ogni intervento, aggiungere qui data, file o funzioni interessati, verifiche eseguite, risultato e problemi rimasti.
