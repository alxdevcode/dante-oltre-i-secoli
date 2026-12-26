# DANTE — Oltre i secoli · v1.5.1
## Audio Narration Update

### Novità
- 10 MP3 originali forniti dall'utente, senza ricodifica.
- Percorso a 11 tappe: dieci narrate e un intermezzo testuale dedicato a Beatrice. Tutti gli identificatori di visita della v1.5 sono conservati, così il diario continua a riconoscere i progressi.
- Cronometro dei sottotitoli e breve movimento di avvicinamento della telecamera legati alla posizione di riproduzione effettiva del file audio. A fine traccia, passaggio automatico alla tappa successiva.
- Pausa/ripresa, avanti/indietro, uscita, volume della voce e attiva/disattiva voce; volume e silenziamento memorizzati localmente e indipendenti dall'audio ambientale.
- Precaricamento progressivo del prossimo MP3, con riutilizzo del player precaricato. In caso di blocco autoplay, pulsante di avvio manuale; in caso di errore o attesa prolungata, prosecuzione in modalità testo. La visita si ferma quando la scheda non è visibile.
- Attribuzione ElevenLabs nel titolo del documento, nella visita guidata e nei crediti.

### Corrispondenza delle tappe
| Tappa | Postazione | File | Durata |
|---|---|---|---:|
| 1 | Busto, introduzione | welcome.mp3 | 43,89 s |
| 2 | Ritratto di Botticelli, vita del poeta | dante.mp3 | 46,76 s |
| 3 | Plastico di Firenze | firenze.mp3 | 45,56 s |
| 4 | Dante e i tre regni, esilio | esilio.mp3 | 46,92 s |
| 5 | Teca della Commedia | commedia.mp3 | 58,83 s |
| 6 | Inferno, Delacroix | inferno.mp3 | 58,51 s |
| 7 | Purgatorio, Flandrin | purgatorio.mp3 | 51,88 s |
| 8 | Paradiso, Doré | paradiso.mp3 | 48,20 s |
| 9 | Beatrice, intermezzo | Testo | 24 s |
| 10 | Sala Ravenna | ravenna.mp3 | 52,19 s |
| 11 | Ritorno al busto, conclusione | ending.mp3 | 54,28 s |

Durata complessiva: 507,01 secondi di audio (8:27), più 24 secondi di intermezzo, circa 8:51 senza pause e attese.

Il testo dei sottotitoli riprende i dieci copioni approvati. I tempi delle frasi sono **stimati** sulla durata misurata e sui silenzi rilevati con FFmpeg; non costituiscono un allineamento fonetico o una trascrizione verificata parola per parola. Per rifinire la sincronizzazione, modificare i campi `at` in `src/tourData.js`.

### Licenza ElevenLabs
Le condizioni ufficiali consultate indicano che l'output creato con il piano gratuito è utilizzabile solo per scopi non commerciali e, se condiviso, necessita di attribuzione nel titolo tramite elevenlabs.io o 11.ai. Il pacchetto segue queste indicazioni aggiungendo l'attribuzione. Il museo gratuito a finalità didattica può rientrare nell'uso non commerciale, ma la gratuità da sola non garantisce tale qualifica. Prima di pubblicare, verificare il piano effettivamente utilizzato, le condizioni applicabili alla voce/modello e la finalità del sito. Non utilizzare queste registrazioni per fini commerciali se generate con piano gratuito; un upgrade successivo non rende retroattivamente commerciali gli audio già generati.

Fonti ufficiali:
- https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform
- https://elevenlabs.io/terms-of-use-eu

### Verifiche
- 12 test automatici superati, inclusi avanzamento, sottotitoli, diario, pool di precaricamento, clock audio e preferenze.
- Build Vite completata. Rimane il precedente avviso sul bundle JavaScript superiore a 500 kB.
- 10 MP3 decodificati integralmente senza errori tramite FFmpeg e confrontati byte per byte con l'archivio fornito.
- Tutti i 76 asset originali preservati. Nessun modello, texture, immagine o traccia ambientale modificato.
- Test visivo e ascolto interattivo da eseguire sul PC: l'eseguibile Chromium non è disponibile nell'ambiente locale di verifica.
- Nessun deploy e nessun push.

### Installazione
Estrarre la patch nella radice di DANTE-Development con la v1.5, sostituendo i file inclusi. Conservare tutti gli altri file e le cartelle, in particolare `public/` e `.git/`.

```cmd
npm test
npm run build
npm run dev
```

Per le prove, aprire la visita guidata, verificare voce, avanzamento, volume, pausa, ripresa e sincronizzazione dei sottotitoli. Se il browser blocca l'avvio automatico, premere Avvia voce.
