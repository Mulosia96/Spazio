# Documento di progetto — Spazio

**Scopo:** memoria aggiornata dei requisiti, delle decisioni e dello stato dell'app.  
**Aggiornato:** 8 ottobre 2026

## Obiettivo

Spazio è una PWA in italiano per un telefono Android e due PC Windows. Raccoglie appunti, attività, eventi di calendario, registrazioni e trascrizioni. I dati restano salvati localmente nel browser di ciascun dispositivo; non c'è sincronizzazione cloud.

L'utente usa Microsoft Teams per le chiamate di lavoro. L'app non registra autonomamente Teams: si possono importare i file audio o le trascrizioni scaricati da Teams; su PC è disponibile l'acquisizione audio del computer quando il browser la supporta.

## Funzioni richieste e implementate

- Appunti e attività modificabili, ricerca negli appunti.
- Attività con scadenza e collegamento al calendario.
- Calendario mensile con appuntamenti.
- Registrazioni audio e import di audio/video e trascrizioni `.vtt`, `.txt` e `.srt`.
- Editor rich text per appunti e dettagli delle attività: grassetto, corsivo, evidenziazione e liste puntate.
- Identificazione facoltativa con colori su attività ed eventi.
- Condivisione dell'app tramite link. Scelta dell'utente: condivide il link, non i propri appunti o il calendario.

## Decisioni e limiti

- L'app pubblicata è `https://lively-disk-35c4.simone-mulonia.workers.dev/`.
- L'utente ha richiesto di rimuovere la sincronizzazione con Google Drive. I dati creati d'ora in poi restano sul dispositivo; per trasferirli occorre usare esportazione e importazione.
- I file eventualmente già presenti nella cartella Google Drive “Spazio” non vengono eliminati o modificati dalla rimozione della funzione.
- Condividere l'indirizzo dell'app non condivide il contenuto personale. Ogni amico avrà un archivio locale separato.
- L'utente ha scelto di non attivare billing/trascrizione automatica Google Cloud. Non includere o pubblicare integrazioni di trascrizione cloud a pagamento senza una nuova richiesta esplicita.
- Le trascrizioni possono essere importate da Teams oppure aggiunte/modificate nell'app. La registrazione dell'app non registra da sola una chiamata Teams.

## Modifiche recenti pubblicate (8 ottobre 2026)

1. Corretto il salvataggio attività: usa l'archivio IndexedDB `tasks` (plurale), anche quando viene creata dal calendario; gli errori vengono mostrati nell'app.
2. Aggiunto editor per appunti e dettagli attività con grassetto, corsivo, evidenziatore ed elenchi puntati; il testo precedente resta modificabile.
3. Aggiunta scelta dei colori per attività ed eventi, mostrati nel calendario e nelle liste.
4. Aggiunto il comando di condivisione del link dell'app, senza condividere i dati.
5. Rimossa la sincronizzazione Google Drive dall'app; i contenuti restano locali per dispositivo e l'esportazione/importazione permette il trasferimento manuale.

La versione precedente, pubblicata prima della palette colori, era `f0d195e2-8189-4fa9-b3f0-6a3f4807d406`.

## Ultima modifica pubblicata

L'8 ottobre 2026 è stata aggiunta all'editor di appunti e attività una palette con sei colori di evidenziazione: giallo, verde, blu, rosa, arancione e viola. Le evidenziazioni gialle già salvate restano compatibili.

Pubblicazione Cloudflare completata, versione `a25d3f46-0ddd-4ab1-8177-4890ae4dd3be`. Il pacchetto aggiornato è `pacchetto-spazio-worker.zip`. Non sono state eseguite prove interattive dopo la pubblicazione.

## Ultima modifica pubblicata

È stato sostituito il saluto fisso “Buongiorno, Simone” con un saluto personalizzato. Al primo accesso ciascun utente inserisce il proprio nome; il pulsante profilo consente di cambiarlo. Il nome è memorizzato localmente nel browser.

Pubblicazione Cloudflare completata, versione `1bc757c8-8daf-4162-a8ee-76c4bb7dfd81`. Il pacchetto aggiornato è `pacchetto-spazio-worker.zip`. Non sono state eseguite prove interattive dopo la pubblicazione.

## Verifiche prima della pubblicazione

- Provare creazione/salvataggio di una nuova attività dalla vista Attività e dal calendario.
- Provare apertura e modifica di attività e eventi esistenti.
- Verificare grassetto, corsivo, evidenziazione e liste dopo salvataggio/riapertura.
- Verificare che i colori selezionati appaiano coerenti in calendario e liste.
- Verificare condivisione link su Android e Windows. Gli amici usano il proprio archivio locale.

## Registro decisioni

| Data | Decisione |
|---|---|
| 7 ottobre 2026 | Supporto per Android e due PC Windows. |
| 8 ottobre 2026 | Rifiutata l'attivazione di billing per trascrizioni Google Cloud; mantenere la funzione disattivata. |
| 8 ottobre 2026 | La condivisione richiesta è solo quella del link, non dei dati personali. |
| 8 ottobre 2026 | Rimozione richiesta della sincronizzazione Google Drive; archiviazione locale per dispositivo. |
