// Dati locali: nessun account, servizio esterno o telemetria.
const key='dante-v15-journal'
export const emptyJournal=()=>({stops:[],chapters:[],tours:0,photos:0})
export function normalizeJournal(value){
 const base=emptyJournal(),v=value||{}
 for(const k of ['stops','chapters'])base[k]=Array.isArray(v[k])?[...new Set(v[k].filter(x=>k==='stops'?typeof x==='string':Number.isInteger(x)&&x>=0&&x<30))]:[]
 for(const k of ['tours','photos'])base[k]=Number.isSafeInteger(v[k])&&v[k]>=0?v[k]:0
 return base
}
export function readJournal(storage=globalThis.localStorage){
 try{return normalizeJournal(JSON.parse(storage.getItem(key)))}catch{return emptyJournal()}
}
export function journalUpdate(state,kind,value){
 const v=normalizeJournal(state)
 if(kind==='stop'&&typeof value==='string')v.stops=[...new Set([...v.stops,value])]
 if(kind==='chapter'&&Number.isInteger(value)&&value>=0&&value<30)v.chapters=[...new Set([...v.chapters,value])]
 if(kind==='tour')v.tours++
 if(kind==='photo')v.photos++
 return v
}
export function recordVisit(kind,value,storage=globalThis.localStorage){
 const v=journalUpdate(readJournal(storage),kind,value)
 try{storage.setItem(key,JSON.stringify(v))}catch{}
 return v
}
