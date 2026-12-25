import React,{useState} from 'react'
import {chapters} from './chapters'
import {read,save} from './Reader'
import {exhibits} from './content'
import plates from './dore.json'
const extras={
 1:['La corsa senza fine','Quale scelta in vita spiega la corsa degli ignavi?','Non prendere mai posizione','Tradire un ospite','Inseguire il denaro','L’insegna impone una direzione a chi in vita non ne scelse nessuna.'],
 5:['Voci nel bosco','Perché le anime sono imprigionate negli alberi?','Rifiutarono il proprio corpo','Distrussero una foresta','Rubarono ai viandanti','Nel contrappasso il legame con il corpo umano è spezzato.'],
 9:['Un prigioniero del vento','Che cosa stringe Lucifero nella sua stessa prigione?','Il vento delle sue ali','Il peso di un masso','Le radici di un albero','Più batte le ali, più il ghiaccio si consolida.'],
 15:['Sotto il masso','Quale colpa corregge il peso che costringe a chinarsi?','Superbia','Ira','Invidia','Chi guardò tutti dall’alto è costretto a piegarsi.'],
 19:['Il colore del mantello','Tre colori accompagnano Beatrice. Di che colore è il mantello?','Verde','Bianco','Rosso','Il velo è bianco, il mantello verde, la veste rossa. Sono i colori di fede, speranza e carità.'],
 25:['L’enigma del pane','Sono fatto di gradini, ma racconto il peso di dipendere da un ospite. Che cosa sono?','La scala altrui','Il monte del Purgatorio','La scala di Giacobbe','La fatica di salire le scale di un altro è una misura concreta dell’esilio.']
}
const timelines={
 7:['La rotta di Ulisse',['Le colonne d’Ercole','Cinque lune in mare','Il turbine davanti al monte'],'Ulisse supera il confine, naviga nell’oceano e infine incontra la tempesta.'],
 17:['Tre incontri',['Catone sulla riva','Manfredi ai piedi del monte','Stazio dopo il terremoto'],'La salita comincia nella libertà, incontra il pentimento e prosegue con la liberazione di Stazio.'],
 27:['L’ascesa di Dante',['Il cielo della Luna','Il cielo di Marte','Il cielo delle stelle fisse'],'La Luna è la prima sfera, Marte accoglie Cacciaguida e le stelle fisse precedono il Primo Mobile.']
}
const portraits={3:[2,'Chi dipinse questa traversata dello Stige?'],13:[3,'Chi dipinse questi penitenti che si sostengono a vicenda?'],29:[4,'Chi illustrò questa rosa di luce?']}
export const tasks=chapters.flatMap((c,i)=>{
 const main={...c,i,mode:'Nel racconto'}
 if(i%2===0)return [main]
 if(extras[i]){
 const [title,prompt,answer,b,d,why]=extras[i]
 return [main,{...main,mode:'Enigma',title,prompt,answer,options:[answer,b,d],why}]
 }
 if(timelines[i]){
 const [title,sequence,why]=timelines[i]
 return [main,{...main,mode:'Cronologia',title,order:true,prompt:'Tocca gli eventi nell’ordine in cui avvengono nel poema.',sequence,options:sequence,why}]
 }
 if(portraits[i]){
 const [n,prompt]=portraits[i],a=exhibits[n]
 return [main,{...main,mode:'In galleria',img:a.img,title:a.title,prompt,answer:a.artist,options:[a.artist,exhibits[(n+1)%6].artist,exhibits[(n+2)%6].artist],why:a.artist+' · '+a.work+' · '+a.date+'. '+a.detail.split('. ')[0]+'.'}]
 }
 return [main,{...main,mode:'Terzina',title:'La voce del poeta',order:true,prompt:'Tocca i versi nell’ordine originale.',options:c.verses,why:c.para}]
})
function shuffle(a){
 const arr=[...a]
 for(let j=arr.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[arr[k],arr[j]]=[arr[j],arr[k]]}
 if(arr.every((v,i)=>a[i]===v))arr.reverse()
 return arr
}
function Round({t,n,next}){
 const [opts]=useState(()=>shuffle(t.options)),[p,set]=useState([]),[result,check]=useState(null)
 const answer=t.order?(t.sequence||t.verses).join(' '):t.answer
 function select(o){
  const v=p.includes(o)?p.filter(k=>k!==o):[...p,o];set(v)
  if(!t.order||v.length===3)check(v.join(' ')===answer)
 }
 return <div className="challenge">
 <small className="rubric">{t.ref} · {t.mode}</small>
 <h2>{t.title}</h2>
 {result===null?<><p>{t.prompt}</p>
 <div className="choices">{opts.map((o,i)=><button key={i} className={p.includes(o)?'chosen':''} onClick={()=>select(o)}><b>{t.order?(p.includes(o)?p.indexOf(o)+1:'·'):'ABC'[i]}</b>{o}</button>)}</div></>:<div aria-live="polite">
 <b>{result?'Risposta esatta':'Da ricordare'}</b>
 <p>{t.order?(t.sequence||t.verses).join(" • "):answer}</p><p>{t.why}</p>
 <button className="next" onClick={()=>next(result)}>{n===44?'Concludi il viaggio':n%15===14?'Cambia regno':'Prosegui'} →</button></div>}
 </div>
}
function Certificate({score,reset}){
 const [name,set]=useState('')
 function download(){
 const c=document.createElement('canvas');c.width=1800;c.height=1200
 const g=c.getContext('2d');g.fillStyle='#f8efd9';g.fillRect(0,0,1800,1200);g.strokeStyle='#b79554'
 for(const n of [42,51,80]){g.lineWidth=n===51?6:2;g.strokeRect(n,n,1800-2*n,1200-2*n)}
 g.textAlign='center'
 ;[[208,36,'D A N T E    /    O L T R E   I   S E C O L I'],[376,88,'Il viaggio dell’anima'],[500,42,'Attestato di partecipazione'],[648,83,name.trim()],[772,41,'ha completato le 45 prove del museo virtuale'],[852,40,'Inferno   ·   Purgatorio   ·   Paradiso'],[990,36,score+' risposte esatte su 45     /     '+new Date().toLocaleDateString('it-IT')]].forEach(([y,s,v])=>{g.fillStyle=s>70?'#812e27':'#34261c';g.font=s+'px Georgia';g.fillText(v,900,y,1480)})
 const a=document.createElement('a');a.download='Attestato-Dante.png';a.href=c.toDataURL();a.click()
 }
 return <div className="challenge"><small className="rubric">Viaggio concluso</small><h2>Riveder le stelle</h2><p>Hai completato 45 prove con {score} risposte esatte. Inserisci il nome da stampare sul tuo attestato di partecipazione.</p><input aria-label="Nome e cognome" placeholder="Nome e cognome" value={name} onChange={e=>set(e.target.value)} maxLength={70}/><button className="next" disabled={!name.trim()} onClick={download}>Scarica attestato</button><button onClick={reset}>Ricomincia</button></div>
}
export function Quest(){
 const [[n,score],change]=useState(()=>read('journey',[0,0]))
 function go(a,b){save('journey',[a,b]);change([a,b])}
 const t=tasks[n],plate=plates[t?.i??29]
 return <div className="folio quest"><div className="bar">Il viaggio dell’anima <span>{Math.min(45,n+1)} / 45</span></div>
 <div className="spread"><div className={'plate '+(t?.img?'portrait':'')}><img alt={t?.img?'Opera da riconoscere':plate.title} src={t?.img||'/dore/'+plate.file}/><span>{t?.img?'Dalla collezione':'Doré · '+plate.canto}</span></div>
 {t?<Round key={n} t={t} n={n} next={ok=>go(n+1,score+Number(ok))}/>:<Certificate score={score} reset={()=>go(0,0)}/>}</div>
 <div className="binding"><span>{['Inferno','Purgatorio','Paradiso'][Math.min(2,Math.floor(n/15))]}</span><progress max="45" value={n}/><span>{score} esatte</span></div></div>
}
