import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {chapters} from './chapters'
import {exhibits} from './content'
import {tomb,tombPages} from './ravenna'
import {city,cityPages} from './firenze'
const collection=[...exhibits,tomb,city]
import plates from './dore.json'
import {sound} from './sound'
import {recordVisit} from './visitor'
export const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('dante1-'+k))??d}catch{return d}}
export const save=(k,v)=>{try{localStorage.setItem('dante1-'+k,JSON.stringify(v))}catch{}}
const notes=[
['Firenze, 1265','Figlio di Alighiero e Bella, Dante cresce in una città divisa fra le grandi famiglie e i nuovi mercanti. Per partecipare alle cariche pubbliche si iscrive all’Arte dei Medici e Speziali. Nel 1300 sarà uno dei priori, per appena due mesi.','Segui la linea del naso fino alle labbra serrate. Il profilo ricorda una medaglia antica. Il rosso del copricapo costruisce una sagoma riconoscibile anche da lontano. Prova a ritrovarla negli altri dipinti.','A metà della vita comune a tutti mi trovai in un bosco buio. Avevo perso la strada giusta.','Un poeta senza corona','All’inizio del canto XXV del Paradiso Dante immagina di tornare al fonte del suo battesimo per ricevere la corona poetica. Il dipinto gli concede idealmente quell’onore. A Firenze non poté più rientrare.'],
['Un ritratto pubblico','Nel 1465 Firenze celebra il secondo centenario della nascita di Dante. In Santa Maria del Fiore il poeta esiliato torna in città sotto gli occhi di tutti. Il profilo della cupola appartiene alla Firenze del pittore, successiva di oltre un secolo alla morte di Dante.','Segui la mano aperta verso l’ingresso dell’Inferno. Al centro sale la montagna del Purgatorio, in alto si incurvano i cieli. L’immagine permette di vedere nello stesso istante ciò che il poema racconta in cento canti.','Conoscerai il sapore salato del pane offerto da altri e la fatica di dover salire e scendere scale di case che non sono tue.','Due date per un esilio','Nel 1300, anno del viaggio immaginario, Dante è ancora un cittadino attivo. Nel 1302 viene condannato mentre è lontano da Firenze. Per il personaggio le parole di Cacciaguida sono futuro. Per lo scrittore sono già esperienza.'],
['Parigi, 1822','Delacroix ha ventiquattro anni quando presenta il dipinto al Salon. Per un grande esordio pubblico sceglie un episodio letterario medievale. La traversata diventa un banco di prova per la pittura romantica, capace di far percepire allo spettatore il pericolo fisico.','Ingrandisci le gocce sulla pelle dei dannati. Da vicino distinguerai piccole pennellate di colori diversi. Da lontano si fondono in acqua lucente. Anche una goccia partecipa al tumulto del quadro.','Mentre attraversavamo la palude immobile un uomo coperto di fango mi si parò davanti e mi domandò perché fossi lì prima della morte.','Chi pesa sulla barca?','Prima di incontrare Filippo, Dante osserva che la barca pare carica soltanto quando sale lui. Virgilio è un’ombra. Il pittore affronta un paradosso affascinante, dare muscoli e peso a corpi che il poeta dichiara incorporei.'],
['Roma, 1835','Flandrin dipinge durante il soggiorno italiano seguito alla vittoria del Prix de Rome. La disciplina del disegno appresa dal maestro Ingres si vede nel modo in cui un profilo si lega al successivo, quasi fosse un rilievo scolpito.','Parti dalle figure in piedi e scendi fino alla fila delle teste chine. Cerca il punto in cui una spalla sostiene la successiva. La linea dei corpi trasforma il bisogno reciproco in una struttura visibile.','Un filo di ferro attraversa e cuce le palpebre di tutti, come si faceva con uno sparviero selvatico per tenerlo quieto.','La voce di Sapìa','La senese Sapìa racconta di aver gioito per la sconfitta dei propri concittadini a Colle. Nel suo nome sente una promessa di sapienza che ha tradito. Ora chiede a Dante di ricordarla ai parenti quando tornerà fra i vivi.'],
['Il poema illustrato','Doré pubblica le tavole per l’Inferno nel 1861. Nel 1868 arrivano Purgatorio e Paradiso. Gli incisori traducono i disegni in matrici di legno, così il contrasto fra inchiostro e carta può raggiungere migliaia di lettori.','Avvicinati ai margini. I singoli corpi diventano file, le file diventano curve, le curve petali. Poi torna al centro. La luce sembra aumentare anche se il supporto è sempre lo stesso foglio.','La comunità dei beati, unita a Cristo dal suo sacrificio, mi si mostrò in forma di rosa bianca.','Un cambio di guida','Dante si gira per fare una domanda a Beatrice. Trova un anziano. Il piccolo gesto, già visto alla scomparsa di Virgilio, segna l’ultimo passaggio di guida. Bernardo preparerà il pellegrino alla contemplazione.'],
['Una lettrice vittoriana','Marie Spartali Stillman, artista britannica di famiglia greca legata ai preraffaelliti, trascorre lunghi periodi in Italia. A fine Ottocento il medioevo italiano offre alla sua cerchia volti, stoffe e vicende da reinterpretare.','Osserva la distanza fra gli occhi e il libro. La figura ha interrotto la lettura. Se copri idealmente il volume, cambia il senso di quello sguardo? Il quadro lascia al visitatore il compito di immaginare l’istante successivo.','Sono Beatrice e ti chiedo di partire. Vengo dal luogo dove desidero tornare. È stato l’amore a spingermi qui e a farmi parlare.','Dal saluto alla domanda','Nella Vita nuova un saluto di Beatrice basta a dare felicità al poeta. Nella Commedia la sua voce acquista l’autorità di una maestra. Nel Paradiso terrestre gli chiederà che cosa abbia fatto della sua vita dopo averla perduta.']
]
function sections(i,art){
 if(art&&i===exhibits.length)return tombPages
 if(art&&i===exhibits.length+1)return cityPages
 if(art){const a=exhibits[i],n=notes[i]
 return [[a.work,a.artist+' · '+a.date+'\n\n'+a.text],[n[0],n[1]],['Dentro il quadro',n[2]],[a.question,a.detail],[a.ref,'«'+a.quote+'»\n\n'+n[3]],[n[4],n[5]]]}
 const c=chapters[i]
 return [[c.title,c.story],[c.ref+' · vv. '+c.line+'–'+(c.line+2),c.verses.join('\n')],['In altre parole',c.para],['Dentro il canto',c.meaning],['Osserva la tavola',plates[i].title+'.\n\n'+(plates[i].canto===c.ref?'Guarda come Doré mette in scena questo canto. Quale dettaglio del racconto ritrovi per primo?':'Questa incisione illustra '+plates[i].canto+'. Confronta la scena con il momento del viaggio che hai appena letto.')+'\n\n'+c.prompt]]
}
function slices(el,items){
 const pages=[]
 for(const [part,[title,body]] of items.entries()){
  let rest=body
  while(rest){
   el.querySelector('h2').textContent=title
   const para=el.querySelector('p')
   let lo=1,hi=rest.length
   while(lo<hi){
    let m=Math.ceil((lo+hi)/2)
    para.textContent=rest.slice(0,m)
    if(el.scrollHeight<=el.clientHeight+1)lo=m
    else hi=m-1
   }
   if(lo<rest.length){
    const space=rest.lastIndexOf(' ',lo)
    if(space>lo*.55)lo=space
   }
   pages.push({title,body:rest.slice(0,lo),part})
   rest=rest.slice(lo).trimStart()
  }
 }
 return pages
}
export function Reader({item,open}){
 const art=!!item,list=art?collection:chapters
 const [i,choose]=useState(art?list.indexOf(item):Math.min(29,read('chapter',0)))
 const [p,turn]=useState(art?0:read('leaf',0)),[pages,set]=useState([]),[zoom,enlarge]=useState(false),[speaking,talk]=useState(false)
 const measure=useRef(),start=useRef(),back=useRef(false),voice=useRef()
 const plate=art?list[i]:plates[i],img=art?plate.img:'/dore/'+plate.file
 const cap=art?plate.artist+' · '+plate.date:'Gustave Doré · '+plate.canto
 useLayoutEffect(()=>{
   let active=true
   const layout=()=>{
    if(!active||!measure.current?.clientHeight)return
    const arr=slices(measure.current,sections(i,art))
    set(arr);turn(n=>back.current?arr.length-1:Math.min(n,arr.length-1))
   }
   layout();back.current=false
   const ro=new ResizeObserver(layout);ro.observe(measure.current)
   document.fonts.ready.then(layout)
   return()=>{active=false;ro.disconnect()}
 },[i])
 const current=pages[p]||pages[0]
 function stop(){voice.current=null;window.speechSynthesis?.cancel();talk(false)}
 useEffect(()=>{stop();if(!art){save('chapter',i);save('leaf',p)}return()=>window.speechSynthesis?.cancel()},[i,p])
 function speak(){
  if(speaking)return stop()
  const u=new SpeechSynthesisUtterance(current.title+'. '+current.body);voice.current=u;u.lang='it-IT';u.rate=.94
  u.onend=u.onerror=()=>{if(voice.current===u)talk(false)}
  talk(true);window.speechSynthesis.speak(u)
 }
 function select(n){if(art){open(list[n].id);return}choose(n);turn(0)}
 function flip(d){
  if(zoom)return enlarge(false)
  sound.paper()
  if(p+d>=0&&p+d<pages.length)turn(p+d)
  else if(i+d>=0&&i+d<list.length){back.current=d<0&&!art;select(i+d)}
  else if(d>0)open(art?'catalogue':'quiz')
 }
 useEffect(()=>{
  const key=e=>{
   if(e.target.tagName==='SELECT')return
   if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();flip(e.key==='ArrowRight'?1:-1)}
   if(e.key==='Escape'&&zoom){e.stopImmediatePropagation();enlarge(false)}
  }
  window.addEventListener('keydown',key,true);return()=>window.removeEventListener('keydown',key,true)
 })
 const last=pages.length>0&&p===pages.length-1
 useEffect(()=>{if(!art&&last)recordVisit('chapter',i)},[art,last,i])
 return <div className="folio">
 <div className="bar"><select aria-label={art?'Opera':'Capitolo'} value={i} onChange={e=>select(+e.target.value)}>{list.map((c,j)=><option key={j} value={j}>{art?c.title:c.ref+' · '+c.title}</option>)}</select>
 {'speechSynthesis' in window&&<button onClick={speak}>{speaking?'Ferma':'Ascolta'}</button>}</div>
 <div className="spread" onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-start.current;if(Math.abs(dx)>55)flip(dx<0?1:-1)}}>
 <button className="plate" onClick={()=>enlarge(true)}><img src={img} alt={art?plate.work:plate.title}/><span>{cap}　＋</span></button>
 <div className="vellum">
 <div className="rubric">{art?'Opera':'Capitolo'} {i+1} / {list.length}　·　{art?(i===exhibits.length?['Biografia','Monumento','Storia','Reperto 3D','Memoria','Versi']:['Opera','Contesto','Analisi','Poema','Versi','Approfondimento'])[current?.part]:['Racconto','Versi','Parafrasi','Interpretazione','Tavola'][current?.part]}</div>
 <div className="paperBox"><div ref={measure} className="copy measure" aria-hidden="true"><h2/><p/></div>
 <div className="copy leaf" key={i+'-'+p} aria-live="polite"><h2>{current?.title}</h2><p>{current?.body}</p></div></div>
 <div className="imprint"><button onClick={()=>enlarge(true)}>Vedi {art?'opera':'incisione'}</button>{plate.id==='ravenna'&&<a target="_blank" rel="noreferrer" href="https://www.turismo.ra.it/cultura-e-storia/luoghi-della-memoria/tomba-dante-alighieri">Storia ↗</a>}<a target="_blank" rel="noreferrer" href={plate.source}>{plate.id==='ravenna'?'Foto':'Fonte'} ↗</a></div>
 </div></div>
 <div className="binding"><button disabled={!i&&!p} onClick={()=>flip(-1)}>← Indietro</button><span>{p+1} / {pages.length}</span><button onClick={()=>flip(1)}>{last?(i===list.length-1?(art?'Opere':'Quiz'):art?'Altra opera':'Altro canto'):'Avanti'} →</button></div>
 {zoom&&<button className="lightbox" onClick={()=>enlarge(false)}><img src={img} alt={plate.work||plate.title}/><span>{cap} · Riduci</span></button>}
 </div>
}
