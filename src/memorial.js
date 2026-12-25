import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const cells=new Set(),step=.15
export function scanBlocked(x,z){
 if(z<17)return false
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(cells.has(Math.round(x/step+a)+','+Math.round(z/step+b)))return true
 return false
}
export function addMemorial(scene,targets,stone,gold,fail,isAlive){
 cells.clear()
 const loader=new T.TextureLoader(),frame=new T.Group()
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
 loader.load('/art/tomba.jpg',m=>{if(!isAlive())return;m.colorSpace=T.SRGBColorSpace;target(make(new T.PlaneGeometry(2.02,2.6),new T.MeshBasicMaterial({map:m,toneMapped:false}),0,0,.105,frame))},undefined,()=>fail('Foto del sepolcro'))
 for(const [x,z] of [[0,15.2],[-3.8,21.8],[3.8,22],[0,24.6]]){
  const light=new T.PointLight('#ffe3b7',19,10,2);light.position.set(x,4.8,z);scene.add(light)
 }
 const names=['material0','material1','material2','material3']
 Promise.all([new GLTFLoader().loadAsync('/models/ravenna/sarcofago.glb'),...names.map(n=>loader.loadAsync('/models/ravenna/'+n+'.jpg'))]).then(([g,...maps])=>{
  if(!isAlive())return
  maps.forEach(m=>{m.flipY=false;m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;m.needsUpdate=true})
  const model=new T.Group();model.add(g.scene)
  model.quaternion.setFromRotationMatrix(new T.Matrix4().set(-.997916688,-.054919367,-.033854787,0,-.062986020,.942933491,.326969712,0,.013965843,.328420910,-.944428219,0,0,0,0,1))
  const bounds=new T.Box3().setFromObject(model,true),size=bounds.getSize(new T.Vector3())
  model.scale.setScalar(6.6/size.x);bounds.setFromObject(model,true)
  const c=bounds.getCenter(new T.Vector3())
  model.position.set(-c.x,.025-bounds.min.y,21.55-c.z);scene.add(model);model.updateMatrixWorld(true)
  const v=new T.Vector3()
  model.traverse(o=>{if(o.isMesh){
   const map=maps[names.indexOf(o.material.name)];if(!map)throw Error('Materiale mancante')
   o.material.dispose();o.material=new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false})
   const a=o.geometry.attributes.position
   for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);if(v.y>.48&&v.y<1.78)cells.add(Math.round(v.x/step)+','+Math.round(v.z/step))}
   target(o)
  }})
 }).catch(e=>{console.error(e);if(isAlive())fail('Reperto di Ravenna')})
}
