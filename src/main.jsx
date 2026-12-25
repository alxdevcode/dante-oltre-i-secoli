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
function App(){
 const [music,setMusic]=useState(false)
 const mount=useRef(null),api=useRef(null);const [modal,setModal]=useState(null),[intro,setIntro]=useState(true),[zone,setZone]=useState('Atrio'),[focus,setFocus]=useState(null),[model,setModel]=useState('loading'),[error,setError]=useState(''),[page,setPage]=useState(0),[q,setQ]=useState(0),[choice,setChoice]=useState(null),[score,setScore]=useState(0),[visited,setVisited]=useState(()=>{try{return JSON.parse(localStorage.getItem('dante-visited')||'[]')}catch{return[]}}),[map,setMap]=useState(false);
 const [seat,setSeat]=useState(null),[failures,fail]=useState([])
 const shown=useRef(false)
 useEffect(()=>{
   if(intro||modal||error||shown.current)return
   shown.current=true
   try{
     if(localStorage.getItem('dante-guida-v1'))return
     localStorage.setItem('dante-guida-v1','1')
   }catch{}
   setModal('guide')
 },[intro,modal,error])
 const open=(id)=>{if(!id)return;setMap(false);setIntro(false);setModal(id);if(collection.some(e=>e.id===id))setVisited(v=>{const n=[...new Set([...v,id])];try{localStorage.setItem('dante-visited',JSON.stringify(n))}catch{}return n;});};
 const enter=()=>{setIntro(false);setModal(error?'catalogue':null)}
  useEffect(()=>{try{api.current=createMuseum(mount.current,{open,seated:setSeat,failure:name=>fail(f=>[...f,name]),focus:setFocus,position:setZone,model:setModel});}catch(e){setModel('error');setError('Il tuo browser non è riuscito ad avviare WebGL. Prova Chrome o Edge con accelerazione hardware attiva.');console.error(e);}return()=>api.current?.dispose();},[]);
 useEffect(()=>{api.current?.active(!intro&&!modal);},[intro,modal]);
 useEffect(()=>{const esc=e=>{if(e.key==='Escape'){setModal(null);setMap(false)}};window.addEventListener('keydown',esc);return()=>window.removeEventListener('keydown',esc)},[]);
 const selected=collection.find(e=>e.id===modal);const focusName=collection.find(e=>e.id===focus)?.title||(focus==='book'?'La Divina Commedia':focus==='seatBook'?'Siediti · Commedia':focus==='seatMuseum'?'Siediti · Museo':null);const startQuiz=()=>{setMap(false);setQ(0);setChoice(null);setScore(0);setModal('quiz')};
 const move=(pos)=>{api.current?.go(pos);setMap(false);setIntro(false)};
 return <main className="museum">
 <div className="world" ref={mount}/><div className="shade"/>
 <header><button className="brand" onClick={()=>{setIntro(true);setModal(null);setMap(false)}}><img src="/sigillo.svg" alt="Dante · Pagina iniziale"/></button><nav><button onClick={()=>open('catalogue')}>Opere</button><button onClick={()=>{setPage(0);open('book')}}>La Commedia</button><button onClick={()=>{setIntro(false);startQuiz()}} aria-label="Quiz · Il viaggio dell’anima">Quiz</button><button onClick={()=>open('plan')}>Mappa</button><button className="icon-btn" aria-label="Informazioni e crediti" onClick={()=>open('credits')}>i</button></nav></header>
 {!modal&&window.AudioContext&&<button className="sonata" aria-label="Suoni e musica" aria-pressed={music} onClick={()=>setMusic(sound.toggle())}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" width="20" height="20"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d={music?'M15 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6'}/></svg><span>{music?'Disattiva audio':'Attiva audio'}</span></button>}
  {!intro&&!modal&&!error&&<><aside className="location"><span className="eyebrow">PERCORSO ESPOSITIVO</span><h2>{zone}</h2><p>{visited.length} di {collection.length} opere visitate</p><div className="progress"><div style={{width:visited.length/collection.length*100+'%'}}/></div></aside><div className="reticle">+</div><div className="focus">{focusName&&<button onClick={()=>api.current?.interact(focus)}>{focusName}<span>{focus?.startsWith('seat')?'E':'E / Apri'}</span></button>}</div>{seat?<div className="seated">{seat==='seatBook'&&focus!=='book'&&<button onClick={()=>open('book')}>Leggi la Commedia</button>}<button onClick={()=>api.current.stand()}>Alzati</button></div>:<div className="touch"><button onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);api.current?.key('KeyW',true)}} onPointerUp={()=>api.current?.key('KeyW',false)} onPointerCancel={()=>api.current?.key('KeyW',false)}>↑</button><div>{[['←','KeyA'],['↓','KeyS'],['→','KeyD']].map(([label,key])=><button key={key} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);api.current?.key(key,true)}} onPointerUp={()=>api.current?.key(key,false)} onPointerCancel={()=>api.current?.key(key,false)}>{label}</button>)}</div></div>}</>}
 {(intro||error)&&<section className="landing"><div className="hero"><span className="eyebrow">MUSEO VIRTUALE</span><h1>Dante</h1><em>Oltre i secoli</em><p>Otto tappe, trenta canti illustrati e un viaggio dalla selva oscura alla luce del Paradiso.</p><div className="actions"><button className="primary" onClick={enter}>{error?'Esplora la collezione':'Entra nel museo 3D'}</button><button onClick={()=>{setPage(0);open('book')}}>Sfoglia il libro</button></div>{error&&<small className="compat">Visita 3D disponibile con WebGL 2 attivo.</small>}</div><div className="credit">Hippolyte Flandrin · 1835<br/><i>Dante e Virgilio tra gli invidiosi</i></div></section>}
 {!intro&&!error&&<footer><span>{failures.length?failures.join(", ")+" · caricamento fallito":model==='loading'?'Caricamento della scultura…':model==='error'?'Scultura non disponibile':''}</span><button onClick={()=>open('credits')}>Crediti</button></footer>}
  {modal&&<div className="overlay" onClick={()=>setModal(null)}><section role="dialog" aria-modal="true" aria-label={selected?.title||'Approfondimento'} className={'dialog '+(selected?'reading':modal==='catalogue'?'collection':modal==='plan'?'plan-dialog':['book','quiz'].includes(modal)?'reading':'')} onClick={e=>e.stopPropagation()}><button className="close" aria-label="Chiudi" onClick={()=>setModal(null)}>×</button>
 {modal==='guide'&&<><span className="eyebrow">GUIDA ALLA VISITA</span><h2>Muoversi nel museo</h2><p>Cammina con WASD o con le frecce. Su telefono usa i pulsanti direzionali. Trascina per guardarti intorno.</p><p>Tocca un’opera o inquadrala e premi E. Seleziona una panchina per sederti. Con <b>Alzati</b> o Esc torni in piedi.</p><div className="actions"><button autoFocus className="primary" onClick={()=>setModal(null)}>Ho capito</button></div></>}
 {selected&&<Reader item={selected} key={selected.id} open={open}/>}
 {modal==='plan'&&<Plan api={api} visited={visited} open={v=>v?open(v):setModal(null)}/>}
 {modal==='book'&&<Reader open={open}/>}{modal==='quiz'&&<Quest/>}
 {modal==='catalogue'&&<><span className="eyebrow">PERCORSO ESPOSITIVO</span><h2>Le opere</h2><div className="works">{collection.map(e=><button key={e.id} onClick={()=>open(e.id)}><img src={e.img} alt={e.work}/><strong>{e.title}</strong><small>{e.artist} · {e.date}</small></button>)}</div></>}{modal==='credits'&&<><span className="eyebrow">INFORMAZIONI</span><h2>Il museo</h2><p>Galleria digitale in React e Three.js. Le riproduzioni di opere storiche e la fotografia con licenza libera provengono da Wikimedia Commons. Ogni scheda rimanda al file originale. Materiali CC0 di <a href="https://polyhaven.com/" target="_blank">Poly Haven</a> (Marble 01, Wood Table 001, Castle Wall Slates).</p><h3>Edizione illustrata</h3><p>Versi da <a href="https://www.gutenberg.org/ebooks/1012" target="_blank">La Divina Commedia</a>. Incisioni di Gustave Doré dall’<a href="https://www.gutenberg.org/ebooks/8800" target="_blank">edizione illustrata</a> digitalizzata da Project Gutenberg. Ogni tavola riporta il canto raffigurato. Decorazioni CC0 da Poly Haven, candelabri di Tina e damasco di colormass e Rico Cilliers. Musica strumentale originale generata per il museo. Effetti ambientali sintetizzati nel browser. Per la lettura viene usata la voce italiana disponibile sul dispositivo.</p><h3>Ravenna</h3><p><a href="https://sketchfab.com/3d-models/stone-sarcophagus-ravenna-italy-05e308cab2f74ee1980482dfebc3f83c" target="_blank" rel="noreferrer">Stone Sarcophagus (Ravenna, Italy)</a>, Jeremy Christopher, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Riproduzione di un reperto adiacente al sepolcro di Dante, con orientamento e dimensioni adattati, texture ridotte e separate. Fotografia del vero sepolcro: <a href="https://commons.wikimedia.org/wiki/File:Dantes_tomb_inside.JPG" target="_blank" rel="noreferrer">Picture by Hay Kranen</a> / <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a>. <a href="https://www.turismo.ra.it/cultura-e-storia/luoghi-della-memoria/tomba-dante-alighieri" target="_blank" rel="noreferrer">Storia del monumento, Ravenna Turismo.</a></p><h3>Firenze</h3><p><a href="https://sketchfab.com/3d-models/centro-storico-di-firenze-brass-city-model-1757c9c1ca624df5b860acb2bd6654fc" target="_blank" rel="noreferrer">Centro storico di Firenze – Brass City Model</a>, Blayne Jackson; <a href="https://sketchfab.com/3d-models/tavolo-ellittico-7585bd7b121b47588fa91b6a087a5e3c" target="_blank" rel="noreferrer">Tavolo ellittico</a>, lelionuccio. Entrambi <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Dimensioni adattate, texture del plastico ridotta, materiale del piano adattato. Il plastico raffigura il centro storico, non una ricostruzione della città del 1300.</p><h3>Scultura</h3><p><em>Bust of Dante Alighieri</em> — Pierre Wilmot, Sketchfab. Licenza <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Modifiche: compattazione dei vertici, normali e UV quantizzate; triangoli e texture conservati. <a href="https://sketchfab.com/3d-models/bust-of-dante-alighieri-32fd03cd7c6d440790a081f5befa1269" target="_blank" rel="noreferrer">Modello originale</a>.</p><h3>Modelli della galleria</h3><p><a href="https://sketchfab.com/3d-models/day-194-the-divine-comedy-dante-1scanday-03a9d79e75ad406bb79e16e0a3feb230" target="_blank">Day 194 · The Divine Comedy (Dante) – 1scanday</a> di emm e <a href="https://sketchfab.com/3d-models/dante-plaster-ornament-c0bea0c14f364ec59039421995fdd0af" target="_blank">Dante Plaster Ornament</a> di Oneironauticus. Sketchfab, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank">CC BY 4.0</a>. Dimensioni adattate alla sala e materiale del gesso convertito per Three.js.</p><h3>Comandi</h3>{!error&&<div className="actions"><button onClick={()=>open('guide')}>Rivedi guida</button>{document.body.requestPointerLock&&<button onClick={()=>{setModal(null);api.current?.active(true);api.current?.lock()}}>Blocca visuale</button>}</div>}<p>WASD o frecce per il movimento, trascina la visuale con mouse o touch. Seleziona un’opera oppure puntala e premi E. Puoi usare la mappa, il libro e il quiz senza navigare nello spazio.</p><p className="muted">Versi di Dante Alighieri, opera di pubblico dominio. Le schede sono sintesi didattiche originali.</p></>}
 </section></div>}
 </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
