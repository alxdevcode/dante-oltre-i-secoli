import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createMuseum} from './museum';
import {exhibits} from './content';
import {tomb} from './ravenna';
import {city} from './firenze';
const collection=[...exhibits,tomb,city];
import './style.css';
import {Plan} from './Visit'
import '@fontsource-variable/manrope'
import '@fontsource-variable/eb-garamond'
import '@fontsource-variable/eb-garamond/wght-italic.css'
import '@fontsource-variable/cormorant-garamond'
import './visit.css'
import '@fontsource-variable/source-serif-4'
import '@fontsource-variable/source-serif-4/wght-italic.css'
import '@fontsource-variable/dm-sans'
import './edition.css'
import {Quest} from './Quest'
import {Reader} from './Reader'
import {sound} from './sound'
import './folio.css'
import './performance.css'
import {LoadingOverlay,Performance,emptyProgress} from './Performance'
import {readQuality,saveQuality} from './quality'
import {Tour} from './Tour'
import {Journal} from './Journal'
import {Photo} from './Photo'
import './tour.css'
function NavIcon({type}){
 const paths={tour:'M8 5v14l11-7z',journal:'M4 5h6a2 2 0 0 1 2 2v14a3 3 0 0 0-3-3H4z M20 5h-6a2 2 0 0 0-2 2v14a3 3 0 0 1 3-3h5z',photo:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'}
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[type]}/></svg>
}
function App(){
 const [music,setMusic]=useState(false),[tour,setTour]=useState(false),[photo,setPhoto]=useState(false)
 const mount=useRef(null),api=useRef(null);const [modal,setModal]=useState(null),[intro,setIntro]=useState(true),[zone,setZone]=useState('Atrio'),[focus,setFocus]=useState(null),[model,setModel]=useState('loading'),[error,setError]=useState(''),[page,setPage]=useState(0),[q,setQ]=useState(0),[choice,setChoice]=useState(null),[score,setScore]=useState(0),[visited,setVisited]=useState(()=>{try{return JSON.parse(localStorage.getItem('dante-visited')||'[]')}catch{return[]}}),[map,setMap]=useState(false);
 const [seat,setSeat]=useState(null),[progress,setProgress]=useState(emptyProgress),[quality,setQuality]=useState(readQuality)
 const changeQuality=value=>{setQuality(value);saveQuality(value);api.current?.setQuality(value)}
 const retry=()=>api.current?.retryAssets()
 const shown=useRef(false)
 useEffect(()=>{
   if(intro||modal||error||tour||photo||shown.current)return
   shown.current=true
   try{
     if(localStorage.getItem('dante-guida-v1'))return
     localStorage.setItem('dante-guida-v1','1')
   }catch{}
   setModal('guide')
 },[intro,modal,error,tour,photo])
 const markWork=id=>{if(collection.some(e=>e.id===id))setVisited(v=>{const n=[...new Set([...v,id])];try{localStorage.setItem('dante-visited',JSON.stringify(n))}catch{}return n;})}
 const open=(id)=>{if(!id)return;setMap(false);setIntro(false);setModal(id);markWork(id)}
 const startTour=()=>{if(!api.current||error)return;setModal(null);setIntro(false);setPhoto(false);setTour(true)}
 const startPhoto=()=>{if(!api.current||error)return;api.current.stand();setModal(null);setIntro(false);setTour(false);setPhoto(true)}
 useEffect(()=>{api.current?.photoMode(photo)},[photo])
 const enter=()=>{setIntro(false);setModal(error?'catalogue':null)}
  useEffect(()=>{try{api.current=createMuseum(mount.current,{open,seated:setSeat,assets:setProgress,focus:setFocus,position:setZone,model:setModel});}catch(e){setModel('error');setError('Il tuo browser non è riuscito ad avviare WebGL. Prova Chrome o Edge con accelerazione hardware attiva.');console.error(e);}return()=>api.current?.dispose();},[]);
 useEffect(()=>{api.current?.active(!intro&&!modal);},[intro,modal]);
 useEffect(()=>{const esc=e=>{if(e.key==='Escape'){setModal(null);setMap(false);setTour(false);setPhoto(false)}};window.addEventListener('keydown',esc);return()=>window.removeEventListener('keydown',esc)},[]);
 const selected=collection.find(e=>e.id===modal);const focusName=collection.find(e=>e.id===focus)?.title||(focus==='book'?'La Divina Commedia':focus==='seatBook'?'Siediti · Commedia':focus==='seatMuseum'?'Siediti · Museo':null);const startQuiz=()=>{setMap(false);setQ(0);setChoice(null);setScore(0);setModal('quiz')};
 const move=(pos)=>{api.current?.go(pos);setMap(false);setIntro(false)};
 return <main className={'museum'+(tour?' guided-mode':'')+(photo?' photo-mode':'')}>
 <div className="world" ref={mount}/><div className="shade"/>
 {!tour&&!photo&&<header><button className="brand" onClick={()=>{setIntro(true);setModal(null);setMap(false)}}><img src="/sigillo.svg" alt="Dante · Pagina iniziale"/></button>
 <nav aria-label="Navigazione del museo">
  <div className="nav-links"><button onClick={()=>open('catalogue')}>Opere</button><button onClick={()=>{setPage(0);open('book')}}>La Commedia</button><button onClick={()=>{setIntro(false);startQuiz()}} aria-label="Quiz · Il viaggio dell’anima">Quiz</button><button onClick={()=>open('plan')}>Mappa</button></div>
  <div className="nav-tools">
   {!error&&<button className="nav-tool experience-tool" title="Visita guidata" aria-label="Visita guidata" onClick={startTour}><NavIcon type="tour"/></button>}
   <button className="nav-tool experience-tool" title="Diario del visitatore" aria-label="Diario del visitatore" onClick={()=>setModal('journal')}><NavIcon type="journal"/></button>
   {!error&&<button className="nav-tool experience-tool" title="Modalità fotografica" aria-label="Modalità fotografica" onClick={startPhoto}><NavIcon type="photo"/></button>}
   <button className="nav-tool" title="Impostazioni grafiche" aria-label="Impostazioni grafiche" aria-haspopup="dialog" onClick={()=>setModal('performance')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.55V21a2 2 0 0 1-4 0v-.08A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.63 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 0 1 0-4h.08A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.88l-.06-.06A2 2 0 0 1 7.03 4.2l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.52V3a2 2 0 0 1 4 0v.08A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9a1.7 1.7 0 0 0 1.52 1H21a2 2 0 0 1 0 4h-.08A1.7 1.7 0 0 0 19.4 15Z"/></svg></button>
   {window.AudioContext&&<button className="nav-tool audio-tool" title={music?'Disattiva audio':'Attiva audio'} aria-label="Suoni e musica" aria-pressed={music} onClick={()=>setMusic(sound.toggle())}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d={music?'M15 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6'}/></svg></button>}
   <button className="icon-btn nav-tool" title="Informazioni e crediti" aria-label="Informazioni e crediti" onClick={()=>open('credits')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg></button>
  </div>
 </nav></header>}
  {!intro&&!modal&&!error&&!tour&&<><aside className="location"><span className="eyebrow">PERCORSO ESPOSITIVO</span><h2>{zone}</h2><p>{visited.length} di {collection.length} opere visitate</p><div className="progress"><div style={{width:visited.length/collection.length*100+'%'}}/></div></aside><div className="reticle">+</div><div className="focus">{focusName&&<button onClick={()=>api.current?.interact(focus)}>{focusName}<span>{focus?.startsWith('seat')?'E':'E / Apri'}</span></button>}</div>{seat?<div className="seated">{seat==='seatBook'&&focus!=='book'&&<button onClick={()=>open('book')}>Leggi la Commedia</button>}<button onClick={()=>api.current.stand()}>Alzati</button></div>:<div className="touch"><button onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);api.current?.key('KeyW',true)}} onPointerUp={()=>api.current?.key('KeyW',false)} onPointerCancel={()=>api.current?.key('KeyW',false)}>↑</button><div>{[['←','KeyA'],['↓','KeyS'],['→','KeyD']].map(([label,key])=><button key={key} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);api.current?.key(key,true)}} onPointerUp={()=>api.current?.key(key,false)} onPointerCancel={()=>api.current?.key(key,false)}>{label}</button>)}</div></div>}</>}
 {(intro||error)&&<section className="landing"><div className="hero"><span className="eyebrow">MUSEO VIRTUALE</span><h1>Dante</h1><em>Oltre i secoli</em><p>Otto tappe, trenta canti illustrati e un viaggio dalla selva oscura alla luce del Paradiso.</p><div className="actions"><button className="primary" onClick={enter}>{error?'Esplora la collezione':'Entra nel museo 3D'}</button>{!error&&<button onClick={startTour}>Visita guidata</button>}<button onClick={()=>{setPage(0);open('book')}}>Sfoglia il libro</button></div>{error&&<small className="compat">Visita 3D disponibile con WebGL 2 attivo.</small>}</div><div className="credit">Hippolyte Flandrin · 1835<br/><i>Dante e Virgilio tra gli invidiosi</i></div></section>}
 {!intro&&!error&&!tour&&!photo&&<footer><div className="footer-actions"><button onClick={()=>open('credits')}>Crediti</button></div></footer>}
 {!error&&<LoadingOverlay status={progress} retry={retry}/>}
 {tour&&<Tour api={api} exit={()=>setTour(false)} markWork={markWork}/>}
 {photo&&<Photo api={api} exit={()=>setPhoto(false)}/>}
  {modal&&<div className="overlay" onClick={()=>setModal(null)}><section role="dialog" aria-modal="true" aria-label={selected?.title||'Approfondimento'} className={'dialog '+(selected?'reading':modal==='catalogue'?'collection':modal==='plan'?'plan-dialog':['book','quiz'].includes(modal)?'reading':'')} onClick={e=>e.stopPropagation()}><button className="close" aria-label="Chiudi" onClick={()=>setModal(null)}>×</button>
 {modal==='journal'&&<Journal visited={visited} collection={collection} open={open} startTour={startTour} error={error}/>}
 {modal==='performance'&&<Performance quality={quality} change={changeQuality} status={progress} retry={retry}/>}
 {modal==='guide'&&<><span className="eyebrow">GUIDA ALLA VISITA</span><h2>Muoversi nel museo</h2><p>Cammina con WASD o con le frecce. Su telefono usa i pulsanti direzionali. Trascina per guardarti intorno.</p><p>Tocca un’opera o inquadrala e premi E. Seleziona una panchina per sederti. Con <b>Alzati</b> o Esc torni in piedi.</p><div className="actions"><button autoFocus className="primary" onClick={()=>setModal(null)}>Ho capito</button></div></>}
 {selected&&<Reader item={selected} key={selected.id} open={open}/>}
 {modal==='plan'&&<Plan api={api} visited={visited} open={v=>v?open(v):setModal(null)}/>}
 {modal==='book'&&<Reader open={open}/>}{modal==='quiz'&&<Quest/>}
 {modal==='catalogue'&&<><span className="eyebrow">PERCORSO ESPOSITIVO</span><h2>Le opere</h2><div className="works">{collection.map(e=><button key={e.id} onClick={()=>open(e.id)}><img src={e.img} alt={e.work}/><strong>{e.title}</strong><small>{e.artist} · {e.date}</small></button>)}</div></>}{modal==='credits'&&<><span className="eyebrow">INFORMAZIONI</span><h2>Il museo</h2><p>Galleria digitale in React e Three.js. Le riproduzioni di opere storiche e la fotografia con licenza libera provengono da Wikimedia Commons. Ogni scheda rimanda al file originale. Materiali CC0 di <a href="https://polyhaven.com/" target="_blank">Poly Haven</a> (Marble 01, Wood Table 001, Castle Wall Slates).</p><h3>Edizione illustrata</h3><p>Versi da <a href="https://www.gutenberg.org/ebooks/1012" target="_blank">La Divina Commedia</a>. Incisioni di Gustave Doré dall’<a href="https://www.gutenberg.org/ebooks/8800" target="_blank">edizione illustrata</a> digitalizzata da Project Gutenberg. Ogni tavola riporta il canto raffigurato. Decorazioni CC0 da Poly Haven, candelabri di Tina e damasco di colormass e Rico Cilliers. Musica strumentale originale generata per il museo. Effetti ambientali sintetizzati nel browser. Per la lettura viene usata la voce italiana disponibile sul dispositivo.</p><h3>Audioguida · elevenlabs.io</h3><p>Narrazioni sintetizzate con <a href="https://elevenlabs.io/" target="_blank" rel="noreferrer">ElevenLabs</a>. Testi originali per il percorso didattico, uso non commerciale.</p><h3>Ravenna</h3><p>DANTE Tomb Lab v0.2 — ricostruzione architettonica originale, scala e orientamento adattati. Bassorilievo: fotografia di <a href="https://commons.wikimedia.org/wiki/File:Tomba_di_dante,_interno,_rilievo_di_pietro_lombardo.JPG" target="_blank" rel="noreferrer">Sailko</a>, ritaglio prospettico e mappa di altezza interpretativa, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>. Opera di Pietro Lombardo. Fotografia del vero sepolcro: <a href="https://commons.wikimedia.org/wiki/File:Dantes_tomb_inside.JPG" target="_blank" rel="noreferrer">Picture by Hay Kranen</a> / <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a>. <a href="https://www.turismo.ra.it/cultura-e-storia/luoghi-della-memoria/tomba-dante-alighieri" target="_blank" rel="noreferrer">Storia del monumento, Ravenna Turismo.</a></p><h3>Firenze</h3><p><a href="https://sketchfab.com/3d-models/centro-storico-di-firenze-brass-city-model-1757c9c1ca624df5b860acb2bd6654fc" target="_blank" rel="noreferrer">Centro storico di Firenze – Brass City Model</a>, Blayne Jackson; <a href="https://sketchfab.com/3d-models/tavolo-ellittico-7585bd7b121b47588fa91b6a087a5e3c" target="_blank" rel="noreferrer">Tavolo ellittico</a>, lelionuccio. Entrambi <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Dimensioni adattate, texture del plastico ridotta, materiale del piano adattato. Il plastico raffigura il centro storico, non una ricostruzione della città del 1300.</p><h3>Scultura</h3><p><em>Bust of Dante Alighieri</em> — Pierre Wilmot, Sketchfab. Licenza <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Modifiche: compattazione dei vertici, normali e UV quantizzate; triangoli e texture conservati. <a href="https://sketchfab.com/3d-models/bust-of-dante-alighieri-32fd03cd7c6d440790a081f5befa1269" target="_blank" rel="noreferrer">Modello originale</a>.</p><h3>Modelli della galleria</h3><p><a href="https://sketchfab.com/3d-models/day-194-the-divine-comedy-dante-1scanday-03a9d79e75ad406bb79e16e0a3feb230" target="_blank">Day 194 · The Divine Comedy (Dante) – 1scanday</a> di emm e <a href="https://sketchfab.com/3d-models/dante-plaster-ornament-c0bea0c14f364ec59039421995fdd0af" target="_blank">Dante Plaster Ornament</a> di Oneironauticus. Sketchfab, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank">CC BY 4.0</a>. Dimensioni adattate alla sala e materiale del gesso convertito per Three.js.</p><h3>Comandi</h3>{!error&&<div className="actions"><button onClick={()=>open('guide')}>Rivedi guida</button>{document.body.requestPointerLock&&<button onClick={()=>{setModal(null);api.current?.active(true);api.current?.lock()}}>Blocca visuale</button>}</div>}<p>WASD o frecce per il movimento, trascina la visuale con mouse o touch. Seleziona un’opera oppure puntala e premi E. Puoi usare la mappa, il libro e il quiz senza navigare nello spazio.</p><p className="muted">Versi di Dante Alighieri, opera di pubblico dominio. Le schede sono sintesi didattiche originali.</p></>}
 </section></div>}
 </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
