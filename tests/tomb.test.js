import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {tombFloor,scanBlocked,tombPlacement} from '../src/tombNavigation.js'
const {x,z,scale:s}=tombPlacement
const local=(a,b)=>[x-a*s,z-b*s]
test('original supplied GLB is byte-identical and self-contained',()=>{
 const b=readFileSync(new URL('../public/models/ravenna/DANTE-Tomb-Lab-v0.2.glb',import.meta.url))
 assert.equal(createHash('sha256').update(b).digest('hex'),'a0cc4b09b79cde158b1b76684da9a70f554e10076283b043d8005924ab265ecc')
 const gltf=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
 assert.equal(gltf.nodes.length,1006)
 assert.equal(gltf.meshes.length,929)
 assert.ok(gltf.images.every(i=>i.bufferView!==undefined))
})
test('entrance, footsteps and interior have a continuous clear path',()=>{
 let last=0
 for(let b=5;b>=0;b-=.04){
  const pos=local(0,b)
  assert.equal(scanBlocked(...pos),false)
  const h=tombFloor(...pos)
  assert.ok(Math.abs(h-last)<.23)
  last=h
 }
 assert.ok(last>.45&&last<.5)
 assert.ok(last+1.67+.12<2.46*s)
})
test('walls, closed rear, altar and fence reject movement',()=>{
 for(const a of [-1,1]){
  assert.ok(scanBlocked(...local(a*1.6,0)))
  assert.ok(scanBlocked(...local(a*.65,1.8)))
  assert.ok(scanBlocked(...local(a*1.5,2.95)))
  assert.equal(scanBlocked(...local(a*3,0)),false)
 }
 assert.ok(scanBlocked(...local(0,-.55)))
 assert.ok(scanBlocked(...local(0,-2)))
 assert.equal(scanBlocked(...local(0,4)),false)
 assert.equal(tombFloor(0,0),0)
})
test('Three.js parses the original GLB and resolves the interactive groups',async()=>{
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
 const b=readFileSync(new URL('../public/models/ravenna/DANTE-Tomb-Lab-v0.2.glb',import.meta.url))
 // Node lacks browser image bitmaps: geometry, hierarchy and JSON are parsed
 // by the real GLTFLoader, while bitmap creation is stubbed.
 globalThis.self=globalThis
 globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
 try{
  const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  for(const name of ['Portale_e_iscrizione','Arca_sepolcrale_e_bassorilievo']){
   const group=scene.getObjectByName(name)
   assert.ok(group)
   let count=0;group.traverse(o=>{if(o.isMesh)count++})
   assert.ok(count>0)
  }
  const {Box3}=await import('three')
  const bounds=new Box3().setFromObject(scene,true)
  assert.ok(bounds.max.y*s<6.67)
  assert.ok(z-bounds.max.z*s>12)
  assert.ok(z-bounds.min.z*s<25.1)
 }finally{delete globalThis.createImageBitmap;delete globalThis.self}
})
