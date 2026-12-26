// The progress indicator counts completed, decoded jobs, not elapsed time.
// Jobs are registered synchronously before dispatch; only two/three run at once.
export class AssetQueue {
 constructor({limit=3,report=()=>{},attempts=3,delays=[800,2000]}={}){
  this.limit=limit;this.report=report;this.attempts=attempts;this.delays=delays
  this.jobs=new Map();this.zone='Atrio';this.running=0;this.closed=false;this.scheduled=false
  this.controller=new AbortController();this.timers=new Set()
 }
 add(id,label,zone,run,{deps=[],priority=0}={}){
  if(this.jobs.has(id))throw Error('Asset duplicato: '+id)
  this.jobs.set(id,{id,label,zone,run,deps,priority,state:'queued',attempt:0,order:this.jobs.size})
  this.schedule();return id
 }
 snapshot(){
  const all=[...this.jobs.values()]
  const ready=all.filter(j=>j.state==='ready').length
  const failed=all.filter(j=>j.state==='failed').map(j=>j.label)
  const loading=all.filter(j=>j.state==='loading'||j.state==='retrying')
  const blocked=all.filter(j=>j.state==='queued'&&j.deps.some(id=>this.jobs.get(id)?.state==='failed')).length
  const retrying=loading.filter(j=>j.state==='retrying').length
  return {total:all.length,ready,failed,blocked,active:loading.map(j=>j.label),retrying,
   percent:all.length?Math.round(ready/all.length*100):0,
   pending:all.length-ready-failed.length-blocked}
 }
 schedule(){
  if(this.closed||this.scheduled)return
  this.scheduled=true;queueMicrotask(()=>{this.scheduled=false;this.pump()})
 }
 pump(){
  if(this.closed)return
  const rank=j=>(j.zone==='Comune'?100:j.zone===this.zone?70:0)+j.priority
  const list=[...this.jobs.values()].filter(j=>j.state==='queued'&&j.deps.every(id=>this.jobs.get(id)?.state==='ready'))
   .sort((a,b)=>rank(b)-rank(a)||a.order-b.order)
  while(this.running<this.limit&&list.length)this.start(list.shift())
  this.report(this.snapshot())
 }
 start(job){
  job.state='loading';job.attempt++;this.running++
  Promise.resolve().then(()=>job.run({attempt:job.attempt,signal:this.controller.signal})).then(()=>{
   if(!this.closed)job.state='ready'
  },err=>{
   if(this.closed)return
   if(job.attempt<this.attempts){
    job.state='retrying'
    const timer=setTimeout(()=>{this.timers.delete(timer);if(!this.closed){job.state='queued';this.schedule()}},this.delays[job.attempt-1]??2000)
    this.timers.add(timer)
   }else{job.state='failed';console.warn('Asset non disponibile:',job.label,err)}
  }).finally(()=>{this.running--;this.schedule()})
 }
 prioritize(zone){if(zone!==this.zone){this.zone=zone;this.schedule()}}
 retryFailed(){
  for(const j of this.jobs.values())if(j.state==='failed'){j.state='queued';j.attempt=0}
  this.schedule()
 }
 dispose(){this.closed=true;this.controller.abort();for(const t of this.timers)clearTimeout(t);this.timers.clear()}
}
