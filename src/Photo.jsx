import React,{useState} from 'react'
import {recordVisit} from './visitor'
export function Photo({api,exit}){
 const [message,setMessage]=useState('')
 function take(){
  try{
   const png=api.current?.capture();if(!png?.startsWith('data:image/png'))throw Error()
   const a=document.createElement('a');a.href=png;a.download='DANTE-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png';a.click();recordVisit('photo');setMessage('Fotografia pronta: controlla i download.')
  }catch{setMessage('Impossibile acquisire la fotografia. Riprova.')}
 }
 return <div className="photo-panel"><span className="eyebrow">MODALITÀ FOTOGRAFICA</span><small>Inquadra con mouse o touch. WASD per muoverti.</small><div><button onClick={exit}>Esci</button><button className="primary" onClick={take}>Scatta fotografia</button></div>{message&&<small role="status">{message}</small>}</div>
}
