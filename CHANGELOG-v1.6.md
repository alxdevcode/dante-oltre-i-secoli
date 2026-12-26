# DANTE — Oltre i secoli · v1.6.0

Patch incrementale per la v1.5.3 (non è una nuova copia completa del museo).

## Ravenna
- Sostituito esclusivamente il reperto precedentemente caricato con il GLB originale fornito dall'utente, DANTE-Tomb-Lab-v0.2.glb.
- Il file conserva byte per byte geometrie, materiali, texture, decorazioni e gerarchia. SHA-256: a0cc4b09b79cde158b1b76684da9a70f554e10076283b043d8005924ab265ecc.
- Posizione (0, 0, 21.8), rotazione Y di 180°, scala uniforme 0,95. Altezza circa 6,56 m; ingresso rivolto verso l'atrio. Nessuna modifica alle dimensioni della sala.
- Collisioni locali e altezza dello sguardo adeguata ai gradini e al pavimento. Le collisioni sono volumi conservativi, non una simulazione fisica della mesh.
- Pianta, scheda del sepolcro e attribuzione del modello aggiornate. La fotografia resta dov'era; la visita guidata di Ravenna mantiene l'inquadratura della fotografia già approvata. Audio, testi narrativi, altri ambienti, UI, luci e impostazioni invariati.
- Modello ricostruito da riferimenti fotografici, non rilievo metrico certificato. Bassorilievo: Sailko, foto CC BY-SA 3.0, ritaglio prospettico e mappa di altezza interpretativa. Opera di Pietro Lombardo. https://commons.wikimedia.org/wiki/File:Tomba_di_dante,_interno,_rilievo_di_pietro_lombardo.JPG — https://creativecommons.org/licenses/by-sa/3.0/
- I file del vecchio reperto rimangono nel progetto se già presenti, ma non vengono più richiesti dal museo.

## Installazione su Windows
Ferma il server locale (Ctrl+C). Estrai lo ZIP nella cartella della v1.5.3 (quella che contiene package.json), sovrascrivendo i file omonimi. Non sostituire tutta la cartella src/public con quelle della patch: unisci le cartelle.
Da CMD, nella cartella del progetto:
    npm ci
    npm run build
    npm test
    npm run dev

Apri Mappa > 12 · Ravenna · Sala del sepolcro > Raggiungi. Attendi il caricamento del tempietto. Cammina dritto verso la porta con W oppure freccia su.

## Verifiche
- Vite build completata. Avviso già presente per il bundle JavaScript superiore a 500 kB.
- 17 test automatici superati (13 preesistenti + 4 nuovi).
- Verifica del file GLB, parsing con GLTFLoader (creazione bitmap simulata in Node), decodifica separata di tutte le 14 immagini incorporate tramite Pillow e percorso pedonale tramite test numerici.
- Il test visivo WebGL in browser non è stato completato: nell'ambiente locale manca l'eseguibile Chromium. Non è stato simulato un collaudo visivo.
- Nessun deploy o push Git.
