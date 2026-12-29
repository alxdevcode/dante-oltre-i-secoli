import test from 'node:test'
import assert from 'node:assert/strict'
import {tourStops,captionAt,stepTime} from '../src/tourData.js'
import {emptyJournal,normalizeJournal,journalUpdate,recordVisit,readJournal} from '../src/visitor.js'
import {createNarration,createNarrationPool,audioClock,audioSettings,saveAudioSettings,seekNarration} from '../src/narration.js'
import {existsSync} from 'node:fs'
test('tour contains all eleven narration files',()=>{
 assert.equal(tourStops.length,11)
 assert.equal(new Set(tourStops.map(s=>s.id)).size,11)
 assert.equal(tourStops.filter(s=>s.audio).length,11)
 assert.equal(new Set(tourStops.filter(s=>s.audio).map(s=>s.audio)).size,11)
 for(const s of tourStops){
  assert.ok(Number.isInteger(s.station)&&s.station>=0&&s.station<=12)
  assert.ok(existsSync(new URL('../public'+s.audio,import.meta.url)))
  assert.equal(s.captions[0].at,0)
  assert.ok(s.captions.every((c,i)=>c.at<s.duration&&(!i||c.at>s.captions[i-1].at)))
 }
})
test('subtitles follow elapsed time, timer caps at end',()=>{
 const s=tourStops[0]
 assert.equal(captionAt(s,0),s.captions[0].text)
 assert.equal(captionAt(s,s.captions[1].at),s.captions[1].text)
 assert.equal(captionAt(s,100),s.captions.at(-1).text)
 assert.equal(stepTime(23,3,24),24)
 assert.equal(stepTime(10,-2,24),10)
})
test('journal counts unique chapters and stops, persists counters',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
 assert.deepEqual(readJournal(storage),emptyJournal())
 recordVisit('stop','busto',storage);recordVisit('stop','busto',storage)
 recordVisit('chapter',3,storage);recordVisit('chapter',3,storage)
 recordVisit('tour',null,storage);recordVisit('photo',null,storage)
 assert.deepEqual(readJournal(storage),{stops:['busto'],chapters:[3],tours:1,photos:1})
 assert.deepEqual(journalUpdate(emptyJournal(),'chapter',30),emptyJournal())
 assert.deepEqual(normalizeJournal({chapters:[1,1,-1,50],photos:-1}),{stops:[],chapters:[1],tours:0,photos:0})
})
test('narration is silent until an optional MP3 is supplied and cleans up',async()=>{
 let constructed=0
 class FakeAudio{
  constructor(src){constructed++;this.src=src;this.events=[]}
  play(){this.events.push('play');return Promise.resolve()}
  pause(){this.events.push('pause')}
  removeAttribute(k){this.events.push(k)}
  load(){this.events.push('load')}
 }
 assert.equal(createNarration(null,FakeAudio),null)
 assert.equal(constructed,0)
 const player=createNarration('/audio/guide/busto.mp3',FakeAudio)
 await player.play();player.pause();player.dispose()
 assert.equal(constructed,1)
 assert.deepEqual(player.audio.events,['play','pause','pause','src','load'])
})

test('audio clock follows media and text fallback advances only by elapsed time',()=>{
 assert.equal(audioClock({currentTime:7.25},0,3,10),7.25)
 assert.equal(audioClock({currentTime:12},0,1,10),10)
 assert.equal(audioClock(null,7,2,10),9)
 assert.equal(audioClock(null,9,2,10),10)
})
test('preloader keeps only next clip and reuses it on entry',()=>{
 let count=0
 class Fake{constructor(){count++;this.loads=0;this.pauses=0}load(){this.loads++}pause(){this.pauses++}removeAttribute(){}}
 const pool=createNarrationPool(Fake)
 pool.preload('/a.mp3');pool.preload('/a.mp3')
 assert.equal(count,1)
 const p=pool.take('/a.mp3');assert.equal(count,1);assert.equal(p.audio.loads,1)
 pool.preload('/b.mp3');assert.equal(count,2);pool.dispose()
 p.dispose();assert.equal(p.audio.pauses,1)
})
test('volume and mute preferences persist and invalid values are clamped',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}
 assert.deepEqual(audioSettings(storage),{volume:.85,muted:false})
 saveAudioSettings({volume:.35,muted:true},storage)
 assert.deepEqual(audioSettings(storage),{volume:.35,muted:true})
 saveAudioSettings({volume:2,muted:false},storage)
 assert.deepEqual(audioSettings(storage),{volume:1,muted:false})
})

test('Beatrice subtitle timings adapt to the provided recording duration',()=>{
 const b=tourStops.find(s=>s.id==='beatrice')
 assert.equal(captionAt(b,4.70,b.duration),b.captions[1].text)
 assert.equal(captionAt(b,0,b.duration),b.captions[0].text)
 assert.equal(captionAt(b,9.40,b.duration*2),b.captions[1].text)
 assert.equal(b.duration,30.746)
 assert.equal(b.captions.map(c=>c.text).join(' '),'Beatrice rappresenta una delle figure più luminose della poesia di Dante. Celebrata nella Vita nuova, diventa nella Commedia il simbolo dell’amore che conduce alla conoscenza. È lei a chiedere a Virgilio di soccorrere il poeta smarrito, e sarà lei a guidarlo attraverso i cieli del Paradiso. In questo dipinto, Marie Spartali Stillman la ritrae accanto a un libro, assorta nei suoi pensieri. Con Beatrice, l’amore non è soltanto sentimento: diventa il cammino attraverso cui l’animo umano si eleva.')
})

test('seeking backward, forward and to zero updates the media clock and captions',()=>{
 const stop=tourStops[0],audio={currentTime:20,readyState:4}
 let target=seekNarration(audio,stop.captions[1].at,stop.duration)
 assert.equal(target.pending,false)
 assert.equal(audioClock(audio,20,0,stop.duration),stop.captions[1].at)
 assert.equal(captionAt(stop,target.time),stop.captions[1].text)
 target=seekNarration(audio,35,stop.duration)
 assert.equal(audio.currentTime,35)
 target=seekNarration(audio,0,stop.duration)
 assert.equal(target.time,0)
 assert.equal(audio.currentTime,0)
 assert.equal(captionAt(stop,target.time),stop.captions[0].text)
})
test('seek is bounded and works for paused audio or text-only playback',()=>{
 const audio={currentTime:10,paused:true,readyState:4}
 assert.deepEqual(seekNarration(audio,-10,40),{time:0,pending:false})
 assert.equal(audio.paused,true)
 assert.deepEqual(seekNarration(audio,100,40),{time:40,pending:false})
 assert.deepEqual(seekNarration(null,13,40),{time:13,pending:false})
 assert.equal(audioClock(null,13,.5,40),13.5)
 assert.deepEqual(seekNarration(audio,NaN,40),{time:0,pending:false})
})
test('seek before metadata can be reapplied when the audio is ready',()=>{
 const audio={readyState:0,currentTime:0}
 assert.deepEqual(seekNarration(audio,18,40),{time:18,pending:true})
 audio.readyState=4
 assert.deepEqual(seekNarration(audio,18,30),{time:18,pending:false})
 assert.equal(audio.currentTime,18)
 const failing={set currentTime(v){throw new Error('not ready')}}
 assert.deepEqual(seekNarration(failing,0,30),{time:0,pending:true})
})
