# DANTE — Oltre i secoli · v1.6.1

Patch esclusivamente per i controlli dell'audioguida, da applicare alla v1.6.0.

- Barra temporale interattiva: spostamento avanti e indietro in tutte le 11 tappe.
- Ricomincia: torna a 0:00 nella tappa corrente, mantenendo lo stato di pausa/riproduzione, il volume e l'opzione voce. Sottotitoli e movimento della telecamera seguono la nuova posizione.
- Riascolta a fine percorso: riparte dalla prima tappa.
- Il resto del museo, incluse tutte le registrazioni, rimane invariato.

Installazione: estrarre il contenuto dello ZIP nella radice di D:\DANTE-Development, unendo le cartelle e sovrascrivendo soltanto i file omonimi. Eseguire npm test, npm run build e npm run dev.

Verifiche: build Vite completata, 20/20 test automatici superati. Test aggiuntivo dell'interfaccia React in DOM simulato, con audio fittizio: seek, sottotitoli, telecamera, pausa, ripresa e riascolto dalla prima tappa superati. La riproduzione effettiva degli MP3 in un browser reale non è stata verificata. Nessun aggiornamento GitHub o Vercel eseguito.
