import React,{useEffect,useRef,useState} from 'react'
import {tourStops,captionAt} from './tourData'
import {createNarrationPool,audioSettings,saveAudioSettings,audioClock,seekNarration} from './narration'
import {recordVisit} from './visitor'
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function TourStage({api,stop,index,pool,settings,setSettings,subtitles,setSubtitles,advance,back,exit,markWork}){
 const [paused,setPaused]=useState(false),[elapsed,setElapsed]=useState(0),[duration,setDuration]=useState(stop.duration)
 const [mode,setMode]=useState(stop.audio?'loading':'text'),[visible,setVisible]=useState(!document.hidden)
 const player=useRef(null),clock=useRef(0),token=useRef(0),finished=useRef(false),mounted=useRef(false),lastTick=useRef(0),wasVisible=useRef(!document.hidden)
 const pendingSeek=useRef(null),seekVersion=useRef(0)
 const opts=useRef(settings);opts.current=settings
 const next=()=>{if(finished.current)return;finished.current=true;player.current?.pause();advance()}
 const updateSettings=patch=>setSettings(s=>({...s,...patch}))
 function seekTo(time,limit=duration){
  const result=seekNarration(player.current?.audio,time,limit)
  pendingSeek.current=result.pending?result.time:null
  clock.current=result.time
  ++seekVersion.current
  lastTick.current=0
  setElapsed(result.time)
  api.current?.tourTime(result.time)
 }
 function playVoice(){
  const n=player.current;if(!n)return
  const serial=++token.current
  setMode('loading')
  const a=n.audio;a.volume=opts.current.volume;a.muted=opts.current.muted
  if(pendingSeek.current!==null||Math.abs(a.currentTime-clock.current)>.25){
   seekTo(clock.current,Number.isFinite(a.duration)&&a.duration>0?a.duration:duration)
  }
  let result;try{result=n.play()}catch(err){setMode(err?.name==='NotAllowedError'?'blocked':'fallback');return}
  Promise.resolve(result).then(()=>{
   if(mounted.current&&token.current===serial)setMode('playing')
  }).catch(err=>{
   if(mounted.current&&token.current===serial)setMode(err?.name==='NotAllowedError'?'blocked':'fallback')
  })
 }
 function silence(){++token.current;player.current?.pause();setMode('fallback');updateSettings({muted:true});setPaused(false)}
 useEffect(()=>{
  mounted.current=true
  api.current?.tourShot(stop.station)
  recordVisit('stop',stop.id);if(stop.work)markWork(stop.work)
  const n=pool.take(stop.audio);player.current=n
  if(n){
   const a=n.audio
   a.volume=opts.current.volume;a.muted=opts.current.muted
   const metadata=()=>{
    if(Number.isFinite(a.duration)&&a.duration>0){
     setDuration(a.duration)
     if(pendingSeek.current!==null)seekTo(pendingSeek.current,a.duration)
    }
   }
   const fail=()=>{++token.current;n.pause();setMode('fallback')}
   a.addEventListener('loadedmetadata',metadata);a.addEventListener('error',fail);metadata()
   if(a.error)fail()
   if(!document.hidden&&!a.error)playVoice()
   const visibility=()=>setVisible(!document.hidden)
   document.addEventListener('visibilitychange',visibility)
   return()=>{mounted.current=false;++token.current;document.removeEventListener('visibilitychange',visibility);a.removeEventListener('loadedmetadata',metadata);a.removeEventListener('error',fail);n.dispose();player.current=null}
  }
  if(stop.audio)setMode('fallback')
  const visibility=()=>setVisible(!document.hidden)
  document.addEventListener('visibilitychange',visibility)
  return()=>{mounted.current=false;document.removeEventListener('visibilitychange',visibility)}
 },[])
 useEffect(()=>{
  const a=player.current?.audio
  if(a){a.volume=settings.volume;a.muted=settings.muted}
 },[settings.volume,settings.muted])
 useEffect(()=>{
  if(wasVisible.current===visible)return
  wasVisible.current=visible
  if(!visible){++token.current;player.current?.pause()}
  else if(!paused&&(mode==='playing'||mode==='loading')&&player.current?.audio.paused)playVoice()
 },[visible])
 // If the request hangs, continue reading rather than locking the museum.
 useEffect(()=>{
  if(mode!=='loading'||paused||!visible)return
  const t=setTimeout(()=>{++token.current;player.current?.pause();setMode('fallback')},20000)
  return()=>clearTimeout(t)
 },[mode,paused,visible])
 useEffect(()=>{
  // The actual media clock drives both captions and the short camera dolly.
  if(paused||!visible||mode==='blocked'||mode==='loading')return
  let raf,prev=performance.now(),alive=true,lastMediaProgress=prev,seenSeek=seekVersion.current
  const tick=now=>{
   if(!alive||finished.current)return
   const dt=Math.min(.25,(now-prev)/1000);prev=now
   const a=mode==='playing'?player.current?.audio:null
   if(seenSeek!==seekVersion.current){seenSeek=seekVersion.current;lastMediaProgress=now}
   // Do not read an old media position or advance to the next stop during a seek.
   if(a&&(a.seeking||pendingSeek.current!==null)){
    if(now-lastMediaProgress>20000){++token.current;player.current?.pause();setMode('fallback');return}
    raf=requestAnimationFrame(tick);return
   }
   const old=clock.current
   clock.current=audioClock(a,clock.current,dt,duration)
   if(a){if(clock.current>old+.001)lastMediaProgress=now;else if(now-lastMediaProgress>20000&&!a.ended){++token.current;player.current?.pause();setMode('fallback');return}}
   api.current?.tourTime(clock.current)
   if(now-lastTick.current>=80||clock.current>=duration){lastTick.current=now;setElapsed(clock.current)}
   if(clock.current>=duration||a?.ended){next();return}
   raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
  return()=>{alive=false;cancelAnimationFrame(raf)}
 },[paused,visible,mode,duration])
 function togglePause(){
  if(!paused){++token.current;player.current?.pause();setPaused(true)}
  else{setPaused(false);if(mode==='playing'||mode==='loading'||mode==='blocked')playVoice()}
 }
 return <>
  <div className="tour-cut" aria-hidden="true"/>
  <div className="tour-top"><span>VISITA GUIDATA · ELEVENLABS.IO</span><button onClick={exit}>Esci <span aria-hidden="true">×</span></button></div>
  <section className="tour-panel" aria-label="Controlli della visita guidata">
   <div className="tour-heading"><span className="eyebrow">TAPPA {index+1} DI {tourStops.length}</span><button onClick={()=>setSubtitles(v=>!v)} aria-pressed={subtitles}>{subtitles?'Nascondi testo':'Mostra testo'}</button></div>
   <h2>{stop.title}</h2>
   {subtitles&&<p className="tour-caption" aria-live="polite">{captionAt(stop,elapsed,duration)}</p>}
   <div className="tour-audio">
    <button className="voice-toggle" aria-pressed={!settings.muted} onClick={()=>updateSettings({muted:!settings.muted})} title={settings.muted?'Attiva voce':'Disattiva voce'}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d={settings.muted?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14'}/></svg>{settings.muted?'Voce disattivata':'Voce attiva'}</button>
    <label className="voice-volume">Volume <input type="range" min="0" max="100" step="1" value={Math.round(settings.volume*100)} onChange={e=>updateSettings({volume:+e.target.value/100})} aria-label="Volume della narrazione"/><span>{Math.round(settings.volume*100)}%</span></label>
    <span className="tour-time">{fmt(elapsed)} / {fmt(duration)}</span>
   </div>
   {mode==='loading'&&!paused&&<small className="tour-status" role="status">Caricamento della voce…</small>}
   {mode==='blocked'&&<div className="tour-status" role="status">Il browser richiede un tocco per avviare l’audio. <button onClick={()=>{setPaused(false);playVoice()}}>Avvia voce</button><button onClick={silence}>Continua senza voce</button></div>}
   {mode==='fallback'&&<small className="tour-status" role="status">Modalità testo: la visita continua senza audio.</small>}
   {mode==='text'&&<small className="tour-status">Intermezzo testuale.</small>}
   <div className="tour-seek">
    <input className="tour-timeline" type="range" min="0" max={duration} step="any"
     value={Math.min(duration,elapsed)} onChange={e=>seekTo(+e.target.value)}
     style={{'--seek-progress':(duration?Math.min(100,elapsed/duration*100):0)+'%'}}
     aria-label="Posizione della narrazione" aria-valuetext={fmt(elapsed)+' di '+fmt(duration)}/>
    <button className="tour-restart" onClick={()=>seekTo(0)} title="Ricomincia questa tappa dall’inizio" aria-label="Ricomincia questa tappa dall’inizio"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2.5 7.3M3 4v7h7"/></svg>Ricomincia</button>
   </div>
   <div className="tour-controls"><button disabled={index===0} onClick={back}>Indietro</button><button onClick={togglePause}>{paused?'Riprendi':'Pausa'}</button><button className="primary" onClick={next}>{index===tourStops.length-1?'Concludi':'Avanti'}</button></div>
  </section>
 </>
}
export function Tour({api,exit,markWork}){
 const [index,setIndex]=useState(0),[finished,setFinished]=useState(false),[settings,setSettings]=useState(audioSettings),[subtitles,setSubtitles]=useState(true)
 const [run,setRun]=useState(0)
 const pool=useRef(null);if(!pool.current)pool.current=createNarrationPool()
 const seen=useRef(new Set()),completed=useRef(false)
 useEffect(()=>{saveAudioSettings(settings)},[settings])
 useEffect(()=>{
  if(finished){pool.current.dispose();return}
  seen.current.add(tourStops[index].id)
  const next=tourStops.slice(index+1).find(s=>s.audio)
  pool.current.preload(next?.audio)
 },[index,finished,run])
 useEffect(()=>()=>{pool.current.dispose();api.current?.endTour()},[])
 const advance=()=>{
  if(index<tourStops.length-1)setIndex(i=>i+1)
  else{setFinished(true);if(!completed.current&&seen.current.size===tourStops.length){completed.current=true;recordVisit('tour')}}
 }
 if(finished)return <>
  <div className="tour-top"><span>VISITA GUIDATA · ELEVENLABS.IO</span><button onClick={exit}>Esci ×</button></div>
  <section className="tour-panel" aria-label="Percorso concluso"><span className="eyebrow">PERCORSO CONCLUSO</span><h2>A riveder le stelle</h2><p className="tour-caption">Hai raggiunto la fine del percorso. Le tappe visitate sono conservate nel diario.</p><div className="tour-controls"><button onClick={()=>{setIndex(0);setRun(r=>r+1);setFinished(false)}}>Riascolta</button><button className="primary" onClick={exit}>Esplora il museo</button></div></section>
 </>
 return <TourStage key={index+':'+run} api={api} stop={tourStops[index]} index={index} pool={pool.current} settings={settings} setSettings={setSettings} subtitles={subtitles} setSubtitles={setSubtitles} advance={advance} back={()=>setIndex(i=>Math.max(0,i-1))} exit={exit} markWork={markWork}/>
}
