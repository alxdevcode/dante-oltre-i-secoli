# DANTE — Oltre i secoli
Prototipo di museo virtuale in React e Three.js. Avvio: npm install, npm run dev. Build: npm run build. Il sito non richiede API o servizi a pagamento. I controlli sono WASD/frecce, trascinamento mouse/touch, E o click per aprire un'opera. Mappa, libro e quiz accessibili dalla barra.
## Crediti
Bust of Dante Alighieri — Pierre Wilmot (Sketchfab), CC BY 4.0. Compattazione dei vertici, normali mediate e quantizzate, UV quantizzate; tutti i 760.009 triangoli conservati. Il modello originale è stato fornito dall'utente. Opere storiche di pubblico dominio (fonti in src/files.json), texture di Poly Haven CC0; testi didattici originali, versi della Commedia di pubblico dominio.

## Galleria
Mappa 9 per il rilievo, 10 e 11 per le sedute. Seleziona una panca con il mouse, il tocco o E. Alzati con Esc o il pulsante. La guida compare al primo ingresso ed è disponibile nelle informazioni.

- Oneironauticus, Dante Plaster Ornament, https://sketchfab.com/3d-models/dante-plaster-ornament-c0bea0c14f364ec59039421995fdd0af (materiale convertito e scala adattata).
- emm, Day 194 · The Divine Comedy (Dante) - 1scanday, https://sketchfab.com/3d-models/day-194-the-divine-comedy-dante-1scanday-03a9d79e75ad406bb79e16e0a3feb230 (scala adattata, geometria originale in volume.glb, texture esterna JPEG a 4096 e 2048 pixel).

Entrambi sotto licenza https://creativecommons.org/licenses/by/4.0/

## Versione 1.0
30 canti scelti (10 per cantica) con terzine dal testo italiano di Project Gutenberg #1012, parafrasi e commenti originali. 30 incisioni di Gustave Doré dall’edizione digitalizzata #8800; per nove capitoli la tavola appartiene a un canto vicino (metadati e didascalia in src/dore.json).
Le sei schede e il libro usano paginazione adattiva senza scorrimento. Il gioco propone 45 prove con punteggio, salvataggio locale e attestato PNG, riconoscimenti, enigmi, scelte narrative e ordinamenti. L’audioguida usa la sintesi vocale italiana del dispositivo.

Nuove risorse CC0 (https://polyhaven.com/license):
- https://polyhaven.com/a/Chandelier_01 — Kirill Sannikov
- https://polyhaven.com/a/brass_candleholders — Tina, variante a tre candele
- https://polyhaven.com/a/quatrefoil_jacquard_fabric — colormass e Rico Cilliers

Decorazioni ornamentali modellate e disegnate per questo progetto; la volta ospita la riproduzione della Candida rosa di Doré. Audio facoltativo.
Colonna sonora originale creata con Sound per la visita, in public/audio/viaggio.mp3. Effetti dei passi, delle candele e della carta sintetizzati in tempo reale. Audio disattivato di default.

## Versione 1.1 — Ravenna
Il museo contiene una settima tappa. L'area commemorativa comprende la scansione del sarcofago accanto al sepolcro di Dante, non il sepolcro contenente le sue spoglie, e una fotografia del vero monumento.
- Stone Sarcophagus (Ravenna, Italy) — Jeremy Christopher, CC BY 4.0, https://sketchfab.com/3d-models/stone-sarcophagus-ravenna-italy-05e308cab2f74ee1980482dfebc3f83c. Geometria e UV originali, orientamento e scala adattati, quattro texture JPEG separate e ridimensionate a 2K.
- Dantes tomb inside.JPG — Picture by Hay Kranen / CC BY 3.0, https://commons.wikimedia.org/wiki/File:Dantes_tomb_inside.JPG (fotografia originale).
- Note storiche: Ravenna Turismo, https://www.turismo.ra.it/cultura-e-storia/luoghi-della-memoria/tomba-dante-alighieri e https://www.turismo.ra.it/myravenna/stories/storia-trafugamento-ossa-dantesche?p=36169.
Candelabri su nuovi piedistalli; rosoni rimossi; citazione rialzata. Tappa 12 nella pianta per raggiungere Ravenna.

## Versione 1.2 — Firenze e Ravenna
Sala Ravenna collegata da un portale realmente percorribile, scansione del contesto funerario a scala architettonica indicativa (larghezza 6,6 m), collisioni locali e fotografia dell'autentico sepolcro. Lampadari rimossi, candelabri conservati.
- Blayne Jackson, Centro storico di Firenze – Brass City Model, https://sketchfab.com/3d-models/centro-storico-di-firenze-brass-city-model-1757c9c1ca624df5b860acb2bd6654fc, CC BY 4.0. Geometria conservata, texture alleggerita, modello suddiviso in tre parti da ricomporre nel browser. Scala adattata.
- lelionuccio, Tavolo ellittico, https://sketchfab.com/3d-models/tavolo-ellittico-7585bd7b121b47588fa91b6a087a5e3c, CC BY 4.0. Piano con materiale opaco adattato, scala adattata.

## Versione 1.3 — Plastico e pubblicazione
Il plastico è ora appoggiato direttamente al piano del tavolo, sotto una teca cilindrica trasparente di diametro 2,21 m, senza piedistallo o vassoio. Le dimensioni del tavolo sono adattate per contenere la copertura; la larghezza e profondità del plastico sono circa 1,92 × 2,06 m.
### Pubblicazione su GitHub e Vercel
1. Crea un repository GitHub e carica il contenuto estratto del pacchetto (non il file ZIP). Escludi node_modules e dist.
2. In Vercel, Add New > Project, importa il repository GitHub.
3. Il file vercel.json imposta Vite, installazione npm ci, comando npm run build e cartella dist. Non sono richieste variabili d'ambiente.
4. Usa Deploy: verrà assegnato un URL .vercel.app. Per un dominio già acquistato: Settings > Domains, Add Domain, poi configura presso il registrar i record DNS indicati da Vercel. Il progetto non richiede un dominio a pagamento.

## Versione 1.4 — Prestazioni e affidabilità

- La coda di caricamento mantiene al massimo tre gruppi di risorse contemporanei (due su dispositivi che dichiarano memoria ≤ 4 GB). Dà priorità alle risorse comuni e alla sala corrente; il busto è caricato per primo. Il plastico attende il tavolo e le sue tre parti vengono scaricate in sequenza.
- L’avanzamento indica il numero di gruppi realmente caricati: texture decodificate e modelli aggiunti alla scena. Non è una percentuale stimata sui byte e non comprende immagini del libro 2D o audio, caricati a richiesta.
- Ogni gruppo ha tre tentativi complessivi, con pause progressive; le richieste scadono dopo 120 secondi. Dopo l’ultimo tentativo il pulsante Riprova riattiva soltanto i gruppi non riusciti e sblocca eventuali dipendenze.
- La qualità si cambia dalle impostazioni (anche durante la visita) e si conserva nel browser: Bassa (rendering a risoluzione ridotta, 30 fps target, senza ombre e particelle), Media (fino a 45 fps, ombre 256 px), Alta (fino a 60 fps, ombre 512 px). I frame al secondo effettivi dipendono dal dispositivo. Il libro 3D usa la texture 2K se necessario o al nuovo tentativo; la scelta della texture avviene al caricamento.
- Le colonne e gli elementi cilindrici ripetuti sono raggruppati per materiale e sala. Le geometrie vengono condivise, le ombre statiche aggiornate al caricamento e al cambio delle impostazioni. Il rendering è sospeso durante i pannelli e quando il documento è nascosto.
- Nessun modello, texture, opera, testo o suono precedente è stato sostituito o rimosso. I crediti restano invariati.
- Verifiche: npm test (coda, priorità, recupero, dipendenze, annullamento), npm run build. In un browser senza WebGL 2 sono disponibili il libro e le schede. La prova visiva completa della visita necessita WebGL 2 e accelerazione hardware.

### Aggiornamento del repository già pubblicato

Per un test senza aggiornare la produzione, estrai il pacchetto di aggiornamento nella cartella del repository locale su un nuovo branch.

    git switch -c v1.4-test
    npm ci
    npm test
    npm run build
    npm run dev

Quando sei soddisfatto, effettua commit e push del branch di test; un progetto Vercel integrato può generare una preview. Non eseguire merge su main finché non vuoi aggiornare il sito in produzione.

## Versione 1.4.1 — Interfaccia e caricamento

- Indicatore unico in basso al centro: mostra il progresso reale anche nella schermata iniziale e si dissolve due secondi dopo il completamento. Se ci sono errori resta visibile con il pulsante Riprova.
- Impostazioni grafiche e audio nella barra superiore con icone, etichette accessibili e stato audio evidenziato. Su schermi stretti la navigazione si dispone su due righe; i controlli touch e le azioni delle panchine rimangono separati dal caricamento.
- Nessuna modifica agli asset, ai testi, alla scena 3D, alle dipendenze o alla configurazione Vercel.

### Applicazione dell'aggiornamento leggero
Estrarre lo ZIP nella radice di DANTE-Development sul branch v1.4-test (o su un branch locale dedicato), confermando la sostituzione dei soli file inclusi. Conservare public/, gli altri file e .git. Eseguire npm test, npm run build e npm run dev. Non è necessario pubblicare o inviare modifiche a GitHub.

## Versione 1.5.0 — Esperienza museale

- Visita guidata di dieci tappe, con dissolvenza fra le inquadrature e un breve avvicinamento della telecamera in ogni postazione. Non percorre automaticamente i corridoi: i cambi di stanza avvengono tramite tagli cinematografici, evitando traiettorie attraverso pareti e arredi. La preferenza di movimento ridotto disattiva la dissolvenza e l'avvicinamento.
- Avanzamento temporizzato, pausa/ripresa, avanti/indietro, uscita e sottotitoli disattivabili. Il percorso parte dal pulsante Visita guidata o dall'icona triangolare della navigazione.
- Diario locale: opere visitate (anche dalle versioni precedenti), tappe guidate raggiunte, canti arrivati all'ultima pagina, stato del quiz, visite guidate concluse e fotografie esportate. Non richiede account o servizi esterni. I dati sono del browser; cancellando la memoria locale si perdono.
- Modalità fotografica: spostamento e inquadratura liberi, salvataggio PNG della scena WebGL senza sovrapposizioni HTML. Il contatore indica gli scatti avviati al download. Esci con il pulsante o Escape.
- Gli asset, i crediti, l'audio originale della galleria, il libro, il quiz e le impostazioni grafiche restano invariati.

### Modificare la visita e aggiungere la voce in futuro

Il file `src/tourData.js` contiene le dieci tappe, gli identificatori delle postazioni, i tempi in secondi, i testi e il campo `audio`. Al momento tutti i campi audio sono null: la visita è testuale e non scarica alcuna voce.

1. Generare una traccia per ogni tappa con VoiceStudio, verificando i diritti di pubblicazione del modello vocale scelto.
2. Creare la directory `public/audio/guide/` e copiare i file MP3, ad esempio `busto.mp3`.
3. Nel file dati, specificare il percorso `audio: '/audio/guide/busto.mp3'` per la relativa tappa (ad esempio trasformando la voce con `{...stop(...),audio:'/audio/guide/busto.mp3'}`). Aggiornare le marcature temporali `at` per far coincidere i sottotitoli con la registrazione.
4. Il player modulare `src/narration.js` viene creato soltanto quando il campo audio è valorizzato. La visita usa durata e posizione della traccia, mette in pausa il player insieme alla visita e ripiega sul testo temporizzato se il browser non consente la riproduzione.

La sintesi vocale preesistente del lettore è separata e resta disponibile. Non è stato generato alcun nuovo audio.

### Applicazione della patch 1.5

Estrarre lo ZIP leggero nella radice di DANTE-Development (sorgente v1.4 o v1.4.1), confermando la sostituzione. La patch include anche i file della v1.4.1, ma non contiene il pacchetto completo: **conservare public/, .git e tutti i file non inclusi**.

    npm ci
    npm test
    npm run build
    npm run dev

Verifiche: nove test Node superati e build Vite completata. Avvio browser headless non riuscito per eseguibile Chromium mancante; il controllo visivo della visita, dei comandi e del download PNG richiede una prova locale con WebGL 2. Nessun deploy o push effettuato.

## Versione 1.5.1 — Narrazione
Dieci MP3 forniti dall'utente in `public/audio/guide/`, più l'intermezzo testuale Beatrice. Il player segue il tempo audio effettivo, offre pausa/ripresa, volume, silenziamento, precaricamento della prossima traccia e fallback testuale. Consultare `CHANGELOG-v1.5.1.md` per mappa delle tappe, installazione, verifiche e condizioni d'uso ElevenLabs. La sincronizzazione delle frasi è stimata dalle pause audio e va rifinita all'ascolto se necessario. Non pubblicare prima di verificare le condizioni di licenza applicabili agli audio.

## Versione 1.6.0 — Tempietto visitabile
Aggiornamento locale della sala Ravenna con DANTE Tomb Lab v0.2 originale, posizionato in scala architettonica e percorribile. La fotografia e la tappa narrata restano invariate. Per dettagli e istruzioni consultare CHANGELOG-v1.6.md.
