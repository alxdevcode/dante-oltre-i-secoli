import * as T from 'three'
import {gltfFile,textureFile} from './assets'

import {tombPlacement} from './tombNavigation'
export {scanBlocked} from './tombNavigation'
export function addMemorial(scene,targets,stone,gold,assets,isAlive){
 const {queue}=assets,frame=new T.Group()
 frame.position.set(-5.72,2.46,15.9);frame.rotation.y=Math.PI/2;scene.add(frame)
 function make(geo,mat,x,y,z,parent=scene){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
 function target(m){m.userData.action='ravenna';targets.push(m);return m}
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=256
 const g=canvas.getContext('2d');g.fillStyle='#201c17';g.fillRect(0,0,1536,256)
 g.strokeStyle='#b49b69';g.lineWidth=4;g.strokeRect(12,12,1512,232)
 g.fillStyle='#e2d1af';g.textAlign='center';g.font='62px Georgia';g.fillText('Ravenna · Il sepolcro di Dante',768,107,1430)
 g.fillStyle='#bba98a';g.font='34px Arial';g.fillText('FOTOGRAFIA DEL SEPOLCRO · HAY KRANEN / CC BY 3.0',768,184,1430)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 make(new T.BoxGeometry(2.32,2.84,.12),gold,0,0,0,frame)
 make(new T.BoxGeometry(2.18,2.7,.13),stone,0,0,.025,frame)
 target(make(new T.PlaneGeometry(2.50,.42),new T.MeshBasicMaterial({map,toneMapped:false}),0,-1.65,.10,frame))
 queue.add('foto-tomba','Foto del sepolcro','Ravenna',async ctx=>{const m=await textureFile('/art/tomba.jpg',ctx);if(!isAlive())return;m.colorSpace=T.SRGBColorSpace;target(make(new T.PlaneGeometry(2.02,2.6),new T.MeshBasicMaterial({map:m,toneMapped:false}),0,0,.105,frame))},{priority:10})
 for(const [x,z] of [[0,15.2],[-3.8,21.8],[3.8,22],[0,24.6]]){
  const light=new T.PointLight('#ffe3b7',19,10,2);light.position.set(x,4.8,z);scene.add(light)
 }
 queue.add('ravenna','Tempietto di Dante','Ravenna',async ctx=>{
  const g=await gltfFile('/models/ravenna/DANTE-Tomb-Lab-v0.2.glb',ctx)
  if(!isAlive())return
  const model=new T.Group()
  model.name='Tempietto di Dante — Tomb Lab v0.2'
  model.add(g.scene)
  model.position.set(tombPlacement.x,tombPlacement.y,tombPlacement.z)
  model.rotation.y=tombPlacement.rotation
  model.scale.setScalar(tombPlacement.scale)
  // Keep the attached GLB's materials, textures and meshes exactly as supplied.
  // Limit picking to the portal and funerary monument rather than all masonry.
  for(const name of ['Portale_e_iscrizione','Arca_sepolcrale_e_bassorilievo']){
   model.getObjectByName(name)?.traverse(o=>{if(o.isMesh)target(o)})
  }
  scene.add(model)
 },{priority:6})
}
