import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const z=-8.5
export function addFlorence(scene,targets,glazing,gold,fail,isAlive){
 const load=new GLTFLoader()
 function mesh(geo,mat,x,y,d){const m=new T.Mesh(geo,mat);m.position.set(x,y,d);scene.add(m);return m}
 const light=new T.SpotLight('#ffe2bb',24,10,.5,.5,1.6);light.position.set(0,4.6,z+1.6);light.target.position.set(0,.8,z);scene.add(light,light.target)
 const tableReady=load.loadAsync('/models/firenze/tavolo.glb').then(({scene:table})=>{
  if(!isAlive())return null
  table.scale.set(1.28,1.30,2.13)
  const bb=new T.Box3().setFromObject(table,true),c=bb.getCenter(new T.Vector3())
  table.position.set(-c.x,-bb.min.y,z-c.z)
  scene.add(table);table.updateMatrixWorld(true)
  let surface=0
  table.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;if(o.material.name==='Glass'){
   surface=Math.max(surface,new T.Box3().setFromObject(o,true).max.y)
   o.material=new T.MeshStandardMaterial({color:'#403a34',roughness:.21,metalness:.35})
  }}})
  if(!surface)throw Error('Piano del tavolo non trovato')
  // Cylindrical glass cover, directly on the original tabletop. No display platform.
  const radius=1.105,height=.55
  mesh(new T.CylinderGeometry(radius,radius,height,96,1,true),glazing,0,surface+height/2,z)
  const lid=mesh(new T.CircleGeometry(radius,96),glazing,0,surface+height,z);lid.rotation.x=-Math.PI/2
  for(const y of [surface+.002,surface+height]){
   const edge=new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({length:96},(_,i)=>new T.Vector3(radius*Math.cos(i*Math.PI/48),y,z+radius*Math.sin(i*Math.PI/48)))),new T.LineBasicMaterial({color:'#d2e5e0',transparent:true,opacity:.43,depthWrite:false}))
   edge.renderOrder=2;scene.add(edge)
  }
  const hit=mesh(new T.CylinderGeometry(radius,radius,height,48),new T.MeshBasicMaterial({visible:false}),0,surface+height/2,z);hit.userData.action='plastico';targets.push(hit)
  return surface
 }).catch(e=>{console.error(e);if(isAlive())fail('Tavolo ellittico');return null})
 const parts=[0,1,2].map(i=>fetch('/models/firenze/citta-'+i+'.bin').then(r=>{if(!r.ok)throw Error('Parte del plastico non disponibile');return r.arrayBuffer()}))
 Promise.all([Promise.all(parts).then(b=>new Blob(b).arrayBuffer()).then(b=>load.parseAsync(b,'')),new T.TextureLoader().loadAsync('/models/firenze/citta.jpg'),tableReady]).then(([g,map,surface])=>{
  if(!isAlive()||surface===null)return
  map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true
  const city=g.scene,bb=new T.Box3().setFromObject(city,true),s=bb.getSize(new T.Vector3()),center=bb.getCenter(new T.Vector3()),v=new T.Vector3()
  let radius=0
  city.updateMatrixWorld(true)
  city.traverse(o=>{if(o.isMesh){const a=o.geometry.attributes.position
   for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);radius=Math.max(radius,Math.hypot(v.x-center.x,v.z-center.z))}
   o.material.dispose();o.material=new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false})
  }})
  city.scale.setScalar(Math.min(1.04/radius,.49/s.y));bb.setFromObject(city,true)
  const c=bb.getCenter(new T.Vector3());city.position.set(-c.x,surface-bb.min.y+.001,z-c.z)
  scene.add(city)
 }).catch(e=>{console.error(e);if(isAlive())fail('Plastico di Firenze')})
}
