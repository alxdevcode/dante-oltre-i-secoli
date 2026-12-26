import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {gltfFile} from './assets'
export function decorate(scene,gold,stone,box,cyl,assets){
 const {queue,texture}=assets
 function image(src){
  const t=texture(src,src.includes('damasco')?'Comune':'Galleria',src.includes('damasco')?'Damasco':'Incisione della volta');t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 function paint(w,h,draw){
  const el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'))
  const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 function put(geo,mat,x,y,z,r=0){
  const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.y=r;scene.add(o);return o
 }
 const cloth=image('/art/damasco.jpg')
 cloth.wrapT=cloth.wrapS=T.RepeatWrapping;cloth.repeat.set(3,19)
 put(new T.PlaneGeometry(3,20),new T.MeshStandardMaterial({map:cloth,color:0xbb7770,roughness:.92}),0,.033,-5.7).rotation.x=-Math.PI/2
 
 const flag=paint(512,1024,g=>{
  const shade=g.createLinearGradient(0,0,512,0)
  shade.addColorStop(0,'#651520');shade.addColorStop(.5,'#b52e30');shade.addColorStop(1,'#69131e')
  g.fillStyle=shade;g.fillRect(0,0,512,1024)
  g.strokeStyle='#e7c37a';g.fillStyle='#ffdf95'
  for(const k of [14,28,44]){g.lineWidth=k===28?7:2;g.strokeRect(k,k,512-2*k,1024-2*k)}
  g.translate(256,415)
  for(const s of [-1,1]){
   g.save();g.scale(s,1)
   g.fill(new Path2D('M0 -240 Q-65 -145 -33 -86 Q-6 -26 -12 90 L0 205Z M-25 48 C-25 -88 -123 -153 -171 -80 Q-201 -30 -137 4 Q-166 -72 -101 -39 Q-90 -28 -80 2 Q-79 -47 -116 -67 Q-46 -52 -42 48 Z M-24 67 Q-22 174 -97 126 Q-52 120 -59 72Z M-60 45 Q-75 -6 -135 32 Q-102 21 -94 47Z M-17 72 Q-13 144 -48 178 L0 213 L0 72Z'))
   g.restore()
  }
  g.fillRect(-77,42,154,22)
  g.font='42px Georgia';g.textAlign='center';g.fillText('F I R E N Z E',0,386)
  for(let n=-4;n<=4;n++){g.save();g.translate(n*40,464);g.rotate(Math.PI/4);g.fillRect(-5,-5,10,10);g.restore()}
  for(let i=0;i<47000;i++){g.fillStyle=i%2?'#ffffff0d':'#0000001a';g.fillRect(Math.random()*512-256,Math.random()*1024-415,1,2)}
 })
 const silk=new T.PlaneGeometry(1.34,2.95,64,16),v=silk.attributes.position
 for(let j=0;j<v.count;j++){const x=v.getX(j),y=v.getY(j);v.setZ(j,.045*Math.sin(x*22+y*.26)+.019*Math.cos(x*36));v.setY(j,y+.05*Math.cos(4*x)-Math.max(0,-y-1)*(.95-1.42*Math.abs(x)))}
 silk.computeVertexNormals()
 const banner=new T.MeshStandardMaterial({map:flag,roughness:.77,emissiveMap:flag,emissive:0x694d3d})
 for(const z of [4.38,3.62,-18.54]){
  const face=z===3.62?Math.PI:0
  for(const x of [-4.12,4.12]){
   put(silk,banner,x,2.62,z,face)
   cyl(.027,.027,1.67,x,4.1,z,gold).rotation.z=Math.PI/2
   for(const k of [-.84,.84])put(new T.SphereGeometry(.067,12,10),gold,x+k,4.1,z)
  }
 }
 function inscription(s,y,z,w,face){
  const t=paint(2048,160,g=>{g.fillStyle='#171416';g.fillRect(0,0,2048,160);g.strokeStyle='#bd955c';g.lineWidth=5;g.strokeRect(6,6,2036,148);g.fillStyle='#eed19a';g.font='italic 91px Georgia';g.textAlign='center';g.fillText(s,1024,108,1930)})
  put(new T.PlaneGeometry(w,w/12.8),new T.MeshBasicMaterial({map:t}),0,y,z,face)
 }
 inscription('Nel mezzo del cammin di nostra vita',6.02,11.66,5.7,Math.PI)
 inscription('RAVENNA · L’ULTIMO RIFUGIO',5.38,11.66,4.0,Math.PI)
 inscription('ATRIO · FIRENZE',5.38,12.34,4.0,0)
 inscription('L’amor che move il sole e l’altre stelle.',5.27,-18.78,4.9,0)
 // Follow the curvature of the vault rather than placing a flat ceiling panel.
 const roof=new T.PlaneGeometry(1,1,64,1),p=roof.attributes.position,u=roof.attributes.uv
 for(let j=0;j<p.count;j++){
  const a=(u.getX(j)-.5)*1.32
  p.setXYZ(j,5.90*Math.sin(a),4.32+2.32*Math.cos(a),-8.5+(u.getY(j)-.5)*6.37)
 }
 roof.computeVertexNormals()
 put(roof,new T.MeshBasicMaterial({map:image('/dore/29.jpg'),color:0xbfa77d,side:T.DoubleSide}),0,0,0)
 for(const x of [-3.61,3.61])cyl(.044,.044,6.42,x,6.148,-8.5,gold).rotation.x=Math.PI/2
 const zs=[8.45,.1,-6.45,-14.5]
 for(const z of zs){
  const l=new T.PointLight('#ffe1ad',18,10,2);l.position.set(0,3.85,z);scene.add(l)

 }
 let flame
 const sites=[[-4.7,10.94],[4.7,10.94],[-3.02,-18.05],[3.02,-18.05],[-3.63,3.36],[3.63,3.36]]
 const baseStone=stone.clone();baseStone.color.set("#504b45");baseStone.roughness=.49
 const capStone=stone.clone();capStone.color.set("#8b8072");capStone.roughness=.58
 function bevel(w,h,d,x,y,z,r,mat){const o=put(new RoundedBoxGeometry(w,h,d,4,r),mat,x,y,z);o.castShadow=o.receiveShadow=true;return o}
 for(const [x,z] of sites){
  bevel(.63,.09,.63,x,.045,z,.024,baseStone)
  bevel(.55,.055,.55,x,.1175,z,.016,capStone)
  bevel(.47,.035,.47,x,.1625,z,.008,gold)
  bevel(.40,.60,.40,x,.48,z,.025,baseStone)
  bevel(.47,.038,.47,x,.799,z,.008,gold)
  bevel(.55,.072,.55,x,.854,z,.016,capStone)
  const light=new T.PointLight("#ffc278",2.4,2.4,2);light.position.set(x,1.65,z);scene.add(light)
 }
 queue.add('candelabri','Candelabri','Atrio',async ctx=>{const g=await gltfFile('/models/brass/brass.gltf',ctx);if(ctx.signal.aborted)return;
  g.scene.traverse(o=>{if(o.isMesh){
    if(o.material.name.endsWith('flame')){flame=o.material;flame.emissive.set('#ff9d42')}
    else o.material.metalness=.34
  }})
  for(const [x,z] of sites){const a=g.scene.clone();a.scale.setScalar(2.18);a.position.set(x,.89,z);a.rotation.y=z>0?Math.PI:0;scene.add(a)}
 },{priority:3})
 const a=new Float32Array(1500)
 for(let i=0;i<a.length;i+=3){a[i]=Math.random()*10-5;a[i+1]=Math.random()*4+.45;a[i+2]=Math.random()*29-18}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(a,3))
 const dust=new T.Points(geo,new T.PointsMaterial({color:0xffe6b2,size:.013,transparent:true,opacity:.32,depthWrite:false}));scene.add(dust)
 return (t,pos)=>{
  if(flame)flame.emissiveIntensity=1.45+.32*Math.sin(t*.021)+.21*Math.sin(t*.037)
  dust.position.y=.17*Math.sin(t*.00075);dust.position.x=.08*Math.sin(t*.00041)
  return sites.some(([x,z])=>Math.hypot(pos.x-x,pos.z-z)<2.8)
 }
}
