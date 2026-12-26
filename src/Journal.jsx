import React from 'react'
import {readJournal} from './visitor'
import {tourStops} from './tourData'
import {read} from './Reader'
export function Journal({visited,collection,open,startTour,error}){
 const data=readJournal()
 const raw=read('journey',[0,0]),quiz=Array.isArray(raw)?raw:[0,0]
 const count=collection.filter(x=>visited.includes(x.id)).length
 const chapter=Number(read('chapter',0))||0
 const stops=tourStops.filter(x=>data.stops.includes(x.id)).length
 return <div className="journal">
  <span className="eyebrow">IL TUO PERCORSO</span><h2>Diario del visitatore</h2><p>Le tue scoperte, conservate su questo dispositivo.</p>
  <div className="journal-stats">
   {[[count,collection.length,'Opere visitate'],[stops,tourStops.length,'Tappe guidate'],[data.chapters.length,30,'Canti completati'],[Math.min(45,quiz[0]||0),45,'Prove del quiz']].map(([n,max,label])=><div key={label}><strong>{n}<small> / {max}</small></strong><span>{label}</span><progress max={max} value={n}/></div>)}
  </div>
  <div className="journal-actions"><button onClick={()=>open('book')}>Riprendi il canto {Math.min(30,chapter+1)}</button><button onClick={()=>open('quiz')}>Riprendi il quiz</button>{!error&&<button onClick={startTour}>Avvia visita guidata</button>}</div>
  <h3>Collezione</h3><div className="journal-list">{collection.map(x=><button key={x.id} onClick={()=>open(x.id)}><span>{x.title}</span><small>{visited.includes(x.id)?'Visitata':'Da scoprire'}</small></button>)}</div>
  <p className="muted">Visite guidate concluse: {data.tours} · Fotografie salvate: {data.photos} · Risposte esatte: {quiz[1]||0}</p>
 </div>
}
