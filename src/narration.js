export function createNarration(source,AudioClass=globalThis.Audio){
 if(!source||!AudioClass)return null
 const audio=new AudioClass(source)
 audio.preload='auto'
 return {
  audio,
  play:()=>audio.play(),
  pause:()=>audio.pause(),
  dispose(){audio.onerror=null;audio.pause();audio.removeAttribute('src');audio.load()}
 }
}

// One upcoming clip only, reused instead of requesting the same clip twice.
export function createNarrationPool(AudioClass=globalThis.Audio){
 let pending=null
 return {
  preload(source){
   if(pending?.source===source)return
   pending?.player.dispose();pending=null
   if(source){const player=createNarration(source,AudioClass);if(player){pending={source,player};player.audio.load()}}
  },
  take(source){
   if(pending?.source===source){const p=pending.player;pending=null;return p}
   return createNarration(source,AudioClass)
  },
  dispose(){pending?.player.dispose();pending=null}
 }
}
export function audioSettings(storage){
 try{
  const v=JSON.parse((storage||globalThis.localStorage).getItem('dante-narration-v151'))
  return {volume:Number.isFinite(v?.volume)?Math.max(0,Math.min(1,v.volume)):0.85,muted:v?.muted===true}
 }catch{return {volume:.85,muted:false}}
}
export function saveAudioSettings(settings,storage){
 try{(storage||globalThis.localStorage).setItem('dante-narration-v151',JSON.stringify(settings))}catch{}
}
export function audioClock(audio,fallback,dt,duration){
 if(audio)return Math.min(duration,Math.max(0,audio.currentTime||0))
 return Math.min(duration,Math.max(0,fallback+Math.max(0,dt)))
}

// Seek the media and return the same bounded time for captions and camera.
// Before metadata, remember the requested position and retry when it is ready.
export function seekNarration(audio,requested,duration){
 const end=Number.isFinite(duration)?Math.max(0,duration):0
 const time=Math.max(0,Math.min(end,Number.isFinite(requested)?requested:0))
 if(!audio)return {time,pending:false}
 try{audio.currentTime=time;return {time,pending:audio.readyState===0}}
 catch{return {time,pending:true}}
}
