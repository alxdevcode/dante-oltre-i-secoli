import test from 'node:test'
import assert from 'node:assert/strict'
import {AssetQueue} from '../src/assetQueue.js'
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function until(fn){for(let i=0;i<100;i++){if(fn())return;await wait(5)}throw Error('Timeout del test')}
test('counts real completions, prioritizes current room, limits simultaneous tasks',async()=>{
 const order=[];let running=0,peak=0;const snapshots=[]
 const q=new AssetQueue({limit:2,report:s=>snapshots.push(s)})
 const run=name=>async()=>{order.push(name);peak=Math.max(peak,++running);await wait(15);running--}
 q.add('g1','Gallery','Galleria',run('g1'))
 q.add('a1','Atrium 1','Atrio',run('a1'))
 q.add('a2','Atrium 2','Atrio',run('a2'))
 q.add('r1','Ravenna','Ravenna',run('r1'))
 await until(()=>q.snapshot().percent===100)
 assert.deepEqual(order.slice(0,2),['a1','a2']);assert.equal(peak,2)
 assert(snapshots.some(s=>s.ready===0&&s.total===4))
 assert(snapshots.some(s=>s.ready>0&&s.ready<4))
 q.dispose()
})
test('retries temporary error automatically, then unlocks dependent model',async()=>{
 let count=0;const statuses=[]
 const q=new AssetQueue({limit:2,delays:[5,5],report:s=>statuses.push(s)})
 q.add('table','Tavolo','Galleria',async()=>{if(++count<3)throw Error('503')})
 q.add('city','Plastico','Galleria',async()=>assert.equal(count,3),{deps:['table']})
 await until(()=>q.snapshot().ready===2)
 assert.equal(count,3);assert.equal(q.snapshot().failed.length,0);assert(statuses.some(s=>s.retrying>0))
 q.dispose()
})
test('manual retry resumes a failed job and its blocked dependency without reloading successful jobs',async()=>{
 let works=false,unrelated=0,attempts=0,city=0
 const q=new AssetQueue({limit:2,attempts:2,delays:[5]})
 q.add('stable','Pietra','Comune',async()=>{unrelated++})
 q.add('table','Tavolo','Galleria',async()=>{attempts++;if(!works)throw Error('network')})
 q.add('city','Plastico','Galleria',async()=>{city++},{deps:['table']})
 await until(()=>q.snapshot().failed.length===1)
 assert.equal(q.snapshot().blocked,1);assert.equal(q.snapshot().ready,1);assert.equal(city,0)
 works=true;q.retryFailed()
 await until(()=>q.snapshot().ready===3)
 assert.equal(attempts,3);assert.equal(city,1);assert.equal(unrelated,1)
 q.dispose()
})
test('reprioritizes remaining jobs when visitor changes room',async()=>{
 let release;const order=[]
 const q=new AssetQueue({limit:1})
 q.add('start','Common','Comune',()=>new Promise(r=>{release=r}))
 q.add('a','Atrium','Atrio',async()=>order.push('a'))
 q.add('r','Ravenna','Ravenna',async()=>order.push('r'))
 await until(()=>typeof release==='function')
 q.prioritize('Ravenna');release()
 await until(()=>q.snapshot().ready===3)
 assert.deepEqual(order,['r','a'])
 q.dispose()
})
test('disposing cancels retry timer and aborts active job',async()=>{
 let signal,attempts=0
 const q=new AssetQueue({limit:2,delays:[30]})
 q.add('a','A','Atrio',async ctx=>{signal=ctx.signal;attempts++;throw Error('failed')})
 await until(()=>q.snapshot().retrying===1)
 q.dispose();await wait(45)
 assert.equal(attempts,1);assert(signal.aborted)
})
