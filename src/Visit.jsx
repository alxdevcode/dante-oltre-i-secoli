import React,{useEffect,useRef,useState} from 'react'

import {exhibits} from './content'
export const stations=[[-5.7,8],[5.7,8],[-5.7,-1],[5.7,-1],[-5.7,-9],[0,-18.65],[0,6.4],[0,-15.3],[5.7,-9],[0,-5],[0,-12],[0,21.5],[0,-8.5]]
export function Plan({api,visited,open}){
 const [x,z,yaw]=api.current?.where()||[0,10,0]
 const [sel,pick]=useState(api.current?6:11)
 const names=[...exhibits.map(e=>e.title),'Busto di Dante','Teca della Commedia','Rilievo di Dante','Panca · Museo','Panca · Commedia','Ravenna · Sala del sepolcro','Firenze · Plastico']
 return <div className="plan"><div className="blueprint"><svg viewBox="-9 -21 18 49" aria-label="Pianta in scala dell’atrio, della galleria e della sala Ravenna">
 <defs><pattern id="tiles" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M2 0H0V2" stroke="#9e8c72" strokeWidth=".035" fill="none"/></pattern></defs>
 <rect x="-6" y="-19" width="12" height="45" fill="#e2d3b7"/><rect x="-6" y="-19" width="12" height="45" fill="url(#tiles)" stroke="#614838" strokeWidth=".4"/>
 <path d="M-6 4H-2.65 M6 4H2.65 M-6 12H-2.65 M6 12H2.65" stroke="#614838" strokeWidth=".5"/>
 <rect x="-1.55" y="-15.7" width="3.1" height="19.7" fill="#963e36" opacity=".58"/>
 {[-5,-12].map(j=><rect key={j} x="-1.15" y={j-.33} width="2.3" height=".66" rx=".1" fill="#372820" stroke="#996e47" strokeWidth=".11"/>)}
 {[-1,1].flatMap(s=>[25.2,18.3,12.8,11.2,5.1,2,-5,-12,-17].map(j=><circle key={s+':'+j} cx={s*5.45} cy={j} r=".36" fill="#937c59" stroke="#554433" strokeWidth=".08"/>))}
 <rect x="-3.3" y="18.9" width="6.6" height="5.3" rx=".07" fill="#777069" fillOpacity=".45" stroke="#594d3d" strokeWidth=".08"/><ellipse cx="0" cy="-8.5" rx="1.54" ry="1.34" fill="#665344" stroke="#997d51" strokeWidth=".1"/>
 <path d="M-1 -16.14h2v1.68h-2Z M-.97 5.78H.97V7.02H-.97Z" fill="#60422e"/>
 <g fontSize=".91" fontFamily="Georgia" textAnchor="middle" fill="#45281e"><text y="8.8">ATRIO</text><text y="-6.9">GALLERIA</text><text y="15.3">RAVENNA</text></g>
 {stations.map(([a,b],i)=>!api.current&&i>=8&&i<=10?null:<g key={i} onClick={()=>pick(i)} style={{cursor:'pointer'}} transform={'translate('+a+' '+b+')'}><circle r="1.25" fill="transparent"/><circle r=".94" fill={i===sel?'#9a2c28':visited.includes(i===11?'ravenna':i===12?'plastico':exhibits[i]?.id)?'#466352':'#302a25'} stroke="#fff1d2" strokeWidth=".11"/><text textAnchor="middle" y=".34" fill="white" fontSize="1">{i+1}</text></g>)}
 {api.current&&<g transform={'translate('+x+' '+z+') rotate('+(-yaw*180/Math.PI)+')'}><path d="M0 0L-1.6 -3H1.6Z" fill="#185cab" opacity=".28"/><path d="M0 -1L.61 .65L0 .4L-.61 .65Z" fill="#1255a1" stroke="white" strokeWidth=".13"/></g>}
 </svg></div><section><small className="eyebrow">PIANO TERRA</small><h2>Pianta del museo</h2><p>{api.current?'La freccia blu indica la tua posizione e la direzione dello sguardo.':'Seleziona un punto per aprire la relativa scheda.'}</p><div className="stops">{names.map((n,i)=>!api.current&&i>=8&&i<=10?null:<button key={i} className={sel===i?'chosen':''} onClick={()=>pick(i)}>{i+1} · {n}</button>)}</div><div className="actions">{api.current&&<button className="primary" onClick={()=>{api.current.visit(sel);open(null)}}>{sel===9||sel===10?'Siediti':'Raggiungi'}</button>}{(sel<8||sel===11||sel===12)&&<button onClick={()=>open(sel===11?'ravenna':sel===12?'plastico':sel===7?'book':sel===6?'vita':exhibits[sel].id)}>{sel===7?'Leggi':'Apri scheda'}</button>}</div></section></div>
}
