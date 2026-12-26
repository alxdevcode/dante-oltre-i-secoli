import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {AssetQueue} from './assetQueue'

async function request(path,{attempt=1,signal}={},kind='arrayBuffer'){
 const controller=new AbortController()
 const cancel=()=>controller.abort()
 if(signal?.aborted)cancel()
 signal?.addEventListener('abort',cancel,{once:true})
 const timeout=setTimeout(cancel,120000)
 try{
  const response=await fetch(path,{signal:controller.signal,cache:attempt>1?'reload':'default'})
  if(!response.ok)throw Error('HTTP '+response.status+' · '+path)
  return await response[kind]()
 }finally{clearTimeout(timeout);signal?.removeEventListener('abort',cancel)}
}
export async function textureFile(path,ctx){
 const blob=await request(path,ctx,'blob')
 if(ctx.signal?.aborted)throw Error('Caricamento annullato')
 const url=URL.createObjectURL(blob)
 try{return await new T.TextureLoader().loadAsync(url)}
 finally{URL.revokeObjectURL(url)}
}
export async function gltfFile(path,ctx){
 const buffer=await request(path,ctx)
 if(ctx.signal?.aborted)throw Error('Caricamento annullato')
 const base=new URL('.',new URL(path,location.href)).href
 // Embedded GLB and external glTF dependencies use the same local asset directory.
 const manager=new T.LoadingManager()
 if(ctx.attempt>1)manager.setURLModifier(url=>{
  const u=new URL(url,base)
  if(u.origin===location.origin&&(u.protocol==='http:'||u.protocol==='https:')){u.searchParams.set('retry',String(ctx.attempt));return u.href}
  return url
 })
 return new GLTFLoader(manager).parseAsync(buffer,base)
}
export const binaryFile=request
export function createAssets(report,onChange,limit=3){
 let lastReady=-1
 const queue=new AssetQueue({limit,report:s=>{report(s);if(s.ready!==lastReady){lastReady=s.ready;onChange()}}})
 const images=new Map()
 const placeholder=document.createElement('canvas');placeholder.width=placeholder.height=1
 const g=placeholder.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1,1)
 function texture(path,zone='Comune',label=path){
  let blank=placeholder
  if(path.includes('nor_gl')){blank=document.createElement('canvas');blank.width=blank.height=1;const c=blank.getContext('2d');c.fillStyle='#8080ff';c.fillRect(0,0,1,1)}
  const t=new T.Texture(blank);t.needsUpdate=true
  let entry=images.get(path)
  if(!entry){
   entry={source:null,clients:[]};images.set(path,entry)
   const imageEntry=entry
   queue.add(path,label,zone,async ctx=>{
    const loaded=await textureFile(path,ctx)
    if(ctx.signal.aborted){loaded.dispose();return}
    imageEntry.source=loaded.image
    for(const tex of imageEntry.clients){tex.image=loaded.image;tex.needsUpdate=true}
    loaded.dispose()
   })
  }
  entry.clients.push(t)
  if(entry.source){t.image=entry.source;t.needsUpdate=true}
  return t
 }
 return {queue,texture}
}
