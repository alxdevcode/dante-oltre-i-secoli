import React,{useEffect,useState} from 'react'
import {qualityProfiles} from './quality'

export const emptyProgress={total:0,ready:0,percent:0,active:[],failed:[],retrying:0,blocked:0,pending:0}
export function AssetProgress({status,retry,compact=false}){
 const {total,ready,percent,active,failed,retrying,blocked,pending}=status
 const done=total>0&&ready===total&&failed.length===0
 const headline=done?'Museo 3D pronto':total===0?'Preparazione del museo…':failed.length?'Alcune risorse non disponibili':pending?'Caricamento delle sale':'Preparazione delle risorse'
 return <div className={'asset-progress'+(compact?' compact':'')} role="status" aria-live="polite">
  <div className="asset-title"><span>{headline}</span><b>{total?percent+'%':''}</b></div>
  {total>0&&<><progress max={total} value={ready} aria-label="Risorse 3D completate"/><small>{ready} / {total} gruppi di risorse caricati</small></>}
  {!compact&&active.length>0&&<small className="asset-current">{active.join(' · ')}</small>}
  {retrying>0&&<small>Nuovo tentativo automatico…</small>}
  {failed.length>0&&<div className="asset-failed"><small>{failed.join(' · ')}{blocked?' · '+blocked+' risorse in attesa':''}</small><button onClick={retry}>Riprova</button></div>}
 </div>
}
// Keep the successful state readable for two seconds; failures never auto-dismiss.
export function LoadingOverlay({status,retry}){
 const done=status.total>0&&status.ready===status.total&&status.failed.length===0
 const [phase,setPhase]=useState('visible')
 useEffect(()=>{
  setPhase('visible')
  if(!done)return
  const fade=setTimeout(()=>setPhase('fading'),2000)
  const hide=setTimeout(()=>setPhase('hidden'),2350)
  return ()=>{clearTimeout(fade);clearTimeout(hide)}
 },[done])
 if(done&&phase==='hidden')return null
 return <div className={'loading-overlay'+(done&&phase==='fading'?' is-fading':'')+(status.failed.length?' has-errors':'')}>
  <AssetProgress status={status} retry={retry} compact/>
 </div>
}
const descriptions={low:'30 fps · risoluzione ridotta · ombre disattivate',medium:'fino a 45 fps · risoluzione bilanciata · ombre leggere',high:'fino a 60 fps · risoluzione e ombre dettagliate'}
export function Performance({quality,change,status,retry}){
 return <><span className="eyebrow">IMPOSTAZIONI</span><h2>Qualità grafica</h2><p>Scegli il livello più adatto al tuo dispositivo. Le modifiche vengono applicate subito, senza riavviare la visita.</p>
 <div className="quality-options" role="group" aria-label="Qualità grafica">{Object.entries(qualityProfiles).map(([id,q])=><button key={id} className={quality===id?'selected':''} aria-pressed={quality===id} onClick={()=>change(id)}><strong>{q.label}</strong><small>{descriptions[id]}</small>{quality===id&&<span className="quality-current">Attiva</span>}</button>)}</div>
 <h3>Risorse del museo</h3><AssetProgress status={status} retry={retry}/><p className="muted">L’avanzamento indica i gruppi di risorse effettivamente caricati, non una stima del tempo. Gli errori temporanei vengono ritentati automaticamente fino a tre tentativi.</p></>
}
