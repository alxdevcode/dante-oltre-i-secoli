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
"# dante-oltre-i-secoli" 
