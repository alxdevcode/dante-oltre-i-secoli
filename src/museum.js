import {decorate} from './decor'
import {addMemorial,scanBlocked} from './memorial'
import {tombFloor} from './tombNavigation'
import {addFlorence} from './florence'
import {sound} from './sound'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three';
import {createAssets,gltfFile,textureFile} from './assets';
import {qualityProfiles,readQuality} from './quality';
import {exhibits} from './content';
const clamp=T.MathUtils.clamp;
function material(assets,name,color,u=1,v=1){
 const names={marble_01:'Marmo',castle_wall_slates:'Pietra',wood_table_001:'Legno'}
 const load=k=>{const t=assets.texture('/art/'+name+'-'+k+'.jpg','Comune',names[name]+' · '+({diff:'colore',nor_gl:'rilievo',rough:'superficie'}[k]));t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);t.anisotropy=4;return t}
 const map=load('diff');map.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map,color,normalMap:load('nor_gl'),normalScale:new T.Vector2(.45,.45),roughnessMap:load('rough'),roughness:.8})
}
export function createMuseum(host,handlers){
 const scene=new T.Scene();scene.background=new T.Color('#141210');scene.fog=new T.FogExp2('#161311',.017);
 const camera=new T.PerspectiveCamera(65,1,.08,70);camera.position.set(0,1.67,9.5);let yaw=0,pitch=0;
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;host.appendChild(renderer.domElement);
 const {queue,texture}=createAssets(handlers.assets,()=>{renderer.shadowMap.needsUpdate=true;scene.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])for(const t of Object.values(m))if(t?.isTexture){const n=Math.min(profile.anisotropy,renderer.capabilities.getMaxAnisotropy());if(t.anisotropy!==n){t.anisotropy=n;t.needsUpdate=true}}})},navigator.deviceMemory<=4?2:3)
 const assets={queue,texture}
 let quality=readQuality(),profile=qualityProfiles[quality]
 const floorM=material(assets,'marble_01','#a29989',4,10),wallM=material(assets,'castle_wall_slates','#b6ac9c'),stoneM=material(assets,'marble_01','#e5d6bc'),wood=material(assets,'wood_table_001','#b28e69');
 const gold=new T.MeshStandardMaterial({color:'#a8894e',metalness:.38,roughness:.29});const dark=new T.MeshStandardMaterial({color:'#271e1a',roughness:.65});const red=new T.MeshStandardMaterial({color:'#401e1e',roughness:.82});const white=new T.MeshStandardMaterial({color:'#e4d7b6',roughness:.76});
 const targets=[];
 const cylinderGeometries=new Map();
 function box(w,h,d,x,y,z,mat,shadow=true){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m;}
 function cyl(rt,rb,h,x,y,z,mat){const key=[rt,rb,h].join(':');if(!cylinderGeometries.has(key))cylinderGeometries.set(key,new T.CylinderGeometry(rt,rb,h,32));const m=new T.Mesh(cylinderGeometries.get(key),mat);m.userData.staticCylinder=true;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
 box(12,.2,45,0,-.1,3.5,floorM,false)
 // Masonry with a constant world-space course height on every wall.
 function masonry(mesh){
 const geo=mesh.geometry,uv=geo.attributes.uv,v=geo.attributes.position,n=geo.attributes.normal
 for(let j=0;j<v.count;j++)uv.setXY(j,(Math.abs(n.getX(j))>.5?v.getZ(j)+mesh.position.z:v.getX(j)+mesh.position.x)/3.6,(v.getY(j)+mesh.position.y)/3.6)
 mesh.receiveShadow=true;return mesh
 }
 for(const s of [-1,1]){
 masonry(box(.35,4.55,45,s*6,2.275,3.5,wallM))
 box(.17,.24,45,s*5.77,.12,3.5,stoneM)
 for(const z of [25.2,18.3,12.8,11.2,5.1,2,-5,-12,-17]){
 const x=s*5.45
 cyl(.245,.29,3.55,x,2.12,z,stoneM)
 for(const [a,b,h,y] of [[.42,.42,.13,.065],[.34,.42,.13,.195],[.35,.35,.09,.305],[.29,.35,.09,.395],[.29,.26,.1,3.93],[.41,.29,.19,4.075],[.45,.42,.09,4.215],[.47,.47,.12,4.32]]){
 cyl(a,b,h,x,y,z,stoneM)}
 for(const y of [.36,3.86,4.26])cyl(y===4.26?.46:.31,y===4.26?.46:.31,.023,x,y,z,gold)
 }}
 // Continuous elliptical barrel vault with transverse stone ribs.
 const vaultM=wallM.clone();vaultM.color.set('#958c80');vaultM.side=T.DoubleSide
 const roof=new T.PlaneGeometry(1,1,80,1),p=roof.attributes.position,uv=roof.attributes.uv
 for(let j=0;j<p.count;j++){const a=uv.getX(j)*Math.PI,z=uv.getY(j)*45-19;p.setXYZ(j,-5.95*Math.cos(a),4.32+2.35*Math.sin(a),z);uv.setXY(j,a*1.22,z/3.6)}
 roof.computeVertexNormals();scene.add(new T.Mesh(roof,vaultM))
 function arch(rx,ry,y,z,r,m){
 const path=new T.CatmullRomCurve3(Array.from({length:49},(_,j)=>new T.Vector3(rx*Math.cos(Math.PI*j/48),y+ry*Math.sin(Math.PI*j/48),z)))
 const rib=new T.Mesh(new T.TubeGeometry(path,64,r,16,false),m);scene.add(rib)
 }
 for(const z of [25.2,18.3,12.8,11.2,5.1,2,-5,-12,-17]){
 arch(5.58,2.09,4.33,z,.205,stoneM)
 for(const d of [-.19,.19])arch(5.59,2.12,4.33,z+d,.065,stoneM)
 }
 for(const z of [-19,26,12,4]){
 const outline=new T.Shape();outline.moveTo(-6,0)
 if(z===4||z===12){outline.lineTo(-2.7,0);outline.lineTo(-2.7,3.24);outline.absellipse(0,3.24,2.7,1.71,Math.PI,0,true);outline.lineTo(2.7,0)}
 outline.lineTo(6,0);outline.lineTo(6,4.32);outline.absellipse(0,4.32,6,2.35,0,Math.PI,false);outline.closePath()
 const wall=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.28,bevelEnabled:false,curveSegments:48}),wallM);wall.position.z=z-.14;scene.add(masonry(wall))
 }
 for(const z of [4,12]){for(const x of [-2.7,2.7]){cyl(.22,.25,3.24,x,1.62,z,stoneM);cyl(.34,.24,.21,x,3.17,z,stoneM);cyl(.27,.36,.25,x,.125,z,stoneM)}
 arch(2.7,1.71,3.24,z,.245,stoneM)
 for(const dz of [-.17,.17])arch(2.7,1.71,3.24,z+dz,.09,stoneM)}
 for(let z=25;z>-19;z-=2){box(11.6,.012,.022,0,.005,z,dark,false);}for(let x=-5;x<6;x+=2)box(.022,.012,44.5,x,.006,3.5,dark,false);
 // Carpet runner, floor borders and coffers.
 box(3.1,.025,20,0,.018,-5.7,red,false);for(let x of [-1.52,1.52])box(.04,.032,20,x,.026,-5.7,gold,false);
 scene.add(new T.HemisphereLight('#d8cbb5','#372119',1.45));const ambient=new T.AmbientLight('#c0a789',.55);scene.add(ambient);
 function spot(x,z,tx,ty,tz,intensity){const l=new T.SpotLight('#ffe3b3',intensity,15,.53,.45,1.4);l.position.set(x,4.28,z);l.target.position.set(tx,ty,tz);scene.add(l,l.target);l.castShadow=(tx===0);l.shadow.mapSize.set(512,512);l.shadow.bias=-.0002;return l;}
 const animate=decorate(scene,gold,stoneM,box,cyl,assets)
 const poses=[[-1,8],[1,8],[-1,-1],[1,-1],[-1,-9],[0,-18.74],null,null,[1,-9]];
 exhibits.forEach((e,i)=>{const [side,z]=poses[i];const group=new T.Group();group.position.set(side*5.73,side?2.18:3.26,z);group.rotation.y=-side*Math.PI/2;scene.add(group);
 function local(w,h,d,x,y,z,mat){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.receiveShadow=true;group.add(mesh);return mesh;}
 const h=side?2.24:2.86,w=h*e.ratio;
 for(const [rim,depth,m] of [[.28,0,wood],[.22,.04,gold],[.17,.07,dark],[.1,.09,gold],[.05,.11,dark]])local(w+rim,h+rim,.1,0,0,depth,m)
 const tex=texture(e.img,i<2?'Atrio':'Galleria',e.title);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 const picture=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false,fog:false}));picture.position.z=.168;group.add(picture);picture.userData.action=e.id;targets.push(picture);
  const plaque=document.createElement('canvas');plaque.width=512;plaque.height=112;let g=plaque.getContext('2d');g.fillStyle='#1b1715';g.fillRect(0,0,512,112);g.strokeStyle='#a88e54';g.strokeRect(3,3,506,106);g.fillStyle='#e5d6b7';g.textAlign='center';g.font='30px Georgia';g.fillText(e.title,256,47);g.font='17px Arial';g.fillText(''+e.artist+'  ·  '+e.date+'',256,78);let pt=new T.CanvasTexture(plaque);pt.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(new T.PlaneGeometry(1.9,.38),new T.MeshBasicMaterial({map:pt}));p.position.set(0,side?-1.57:-1.84,.17);group.add(p);p.userData.action=e.id;targets.push(p);if(side)spot(side*3.9,z,side*5.6,2.45,z,12);else spot(0,-16.55,0,3.26,-18.7,10);
 });
 // Sculptural pedestal at atrium; actual model loaded asynchronously.
 const base=material(assets,'marble_01','#575759'),edge=material(assets,'marble_01','#807d76')
 function plinth(w,d,h,y,r,m){curved(w,h,d,0,y+h/2,6.4,r,m)}
 plinth(1.81,1.24,.095,0,.024,base)
 plinth(1.63,1.1,.07,.095,.014,edge)
 plinth(1.51,1.01,.76,.165,.025,base)
 plinth(1.56,1.05,.021,.925,.005,gold)
 plinth(1.75,1.16,.06,.946,.013,edge)
 plinth(1.94,1.24,.076,1.006,.017,base)
 spot(-1.65,8.65,0,2.15,6.4,32);const rim=new T.PointLight('#ffebcf',12,5);rim.position.set(-1.3,2.9,5);scene.add(rim);
 const fill=new T.PointLight('#fff4e6',8,4.5);fill.position.set(1.3,2.3,7.9);scene.add(fill)
  let alive=true;queue.add('dante','Busto di Dante','Atrio',async ctx=>{const g=await gltfFile('/models/dante.glb',ctx);if(!alive)return;const model=g.scene;let bb=new T.Box3().setFromObject(model);let s=1.66/bb.getSize(new T.Vector3()).y;model.scale.setScalar(s);model.updateMatrixWorld(true);bb=new T.Box3().setFromObject(model);const ctr=bb.getCenter(new T.Vector3());model.position.set(-ctr.x,1.082-bb.min.y,6.4-ctr.z);model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(model);const hitbox=new T.Mesh(new T.BoxGeometry(1.84,1.66,1.11),new T.MeshBasicMaterial({visible:false}));hitbox.position.set(0,1.912,6.4);hitbox.userData.action='vita';scene.add(hitbox);targets.push(hitbox);handlers.model('ready');},{priority:40});
 // Carrara display plinth, optically clear case.
 addMemorial(scene,targets,stoneM,gold,assets,()=>alive)
 const caseZ=-15.3
 const carrara=material(assets,'marble_01','#fff9ec')
 curved(1.86,.105,1.58,0,.0525,caseZ,.018,base)
 curved(1.72,.035,1.44,0,.1225,caseZ,.007,gold)
 curved(1.71,.82,1.43,0,.55,caseZ,.022,carrara)
 curved(1.80,.025,1.52,0,.9725,caseZ,.006,gold)
 curved(1.96,.095,1.68,0,1.0325,caseZ,.02,carrara)
 curved(1.81,.016,1.53,0,1.088,caseZ,.005,gold)
 curved(1.76,.018,1.48,0,1.095,caseZ,.005,dark)

 const panes=new T.BoxGeometry(1.78,1.44,1.5)
 const glazing=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying vec3 N,V;void main(){
 vec4 eye=modelViewMatrix*vec4(position,1.);
 N=normalMatrix*normal; V=-eye.xyz;gl_Position=projectionMatrix*eye;}`,
 fragmentShader:`varying vec3 N,V;void main(){
 vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
 float edge=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
 float glint=pow(max(0.,dot(r,normalize(vec3(.32,.68,.77)))),85.);
 float strip=1.-smoothstep(.0,.085,abs(r.x+.26*r.y-.36));
 gl_FragColor=vec4(mix(vec3(.58,.8,.86),vec3(1.,.96,.83),glint),.036+.29*edge+.23*glint+.052*strip);
 }`
 })
 addFlorence(scene,targets,glazing,gold,assets,()=>alive)
 const glass=new T.Mesh(panes,glazing);glass.position.set(0,1.816,caseZ);scene.add(glass)
 const seams=new T.LineSegments(new T.EdgesGeometry(panes),new T.LineBasicMaterial({color:'#bee6db',transparent:true,opacity:.6,depthWrite:false}))
 seams.position.copy(glass.position);seams.renderOrder=2;scene.add(seams)
 // Glass is excluded from artwork picking. A narrow hit area makes pages easy to tap.
 const bookTarget=new T.Mesh(new T.BoxGeometry(1.55,.37,1.06),new T.MeshBasicMaterial({visible:false}))
 bookTarget.position.set(0,1.32,caseZ);bookTarget.userData.action='book';scene.add(bookTarget);targets.push(bookTarget)
 // The scan already contains the light on the paper. Keep its original UVs.
 async function loadPages(ctx){
   const low=quality==='low'||renderer.capabilities.maxTextureSize<4096 || navigator.deviceMemory<=4||ctx.attempt>1
   const url='/models/pagine-lite.jpg'
   const map=await textureFile(low?url:'/models/pagine.jpg',ctx)
   map.flipY=false
   map.colorSpace=T.SRGBColorSpace
   map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
   map.needsUpdate=true
   return map
 }
 async function display(volume,ctx){
   const [{scene:object},pages]=await Promise.all([
     gltfFile(volume?'/models/volume.glb':'/models/rilievo.glb',ctx),
     volume?loadPages(ctx):null
   ])
   if(!alive)return
   const bounds=new T.Box3().setFromObject(object,true)
   const size=bounds.getSize(new T.Vector3())
   object.scale.setScalar(volume?Math.min(1.59/size.x,1.34/size.z,.94/size.y):2.32/size.y)
   bounds.setFromObject(object,true)
   const center=bounds.getCenter(new T.Vector3())
   if(volume)object.position.set(-center.x,1.105-bounds.min.y,caseZ-center.z)
   else object.position.set(5.826-bounds.max.x,2.22-center.y,-9-center.z)
   object.traverse(o=>{if(o.isMesh){
     o.castShadow=true;o.receiveShadow=true
     if(volume){
       if(!o.geometry.attributes.uv||!pages?.image?.width)throw Error('Texture del libro non disponibile')
       o.material.dispose()
       o.material=new T.MeshBasicMaterial({map:pages,side:T.DoubleSide,toneMapped:false})
     }
   }})
   scene.add(object)
 }
 for(const volume of [true,false])queue.add(volume?'libro':'rilievo',volume?'Libro 3D':'Rilievo','Galleria',ctx=>display(volume,ctx),{priority:volume?7:4})
 spot(3.35,-8.25,5.55,2.2,-9,17)
 spot(0,-13,0,1.4,-15.3,14);
 const hide=new T.MeshStandardMaterial({color:'#712c25',roughness:.52,normalMap:wood.normalMap,normalScale:new T.Vector2(.08,.08)}),metal=new T.MeshStandardMaterial({color:'#564537',metalness:.48,roughness:.36}),welt=new T.MeshStandardMaterial({color:'#a66143'})
 function curved(w,h,d,x,y,z,r,m){const obj=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,r),m);obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;scene.add(obj)}
 for(const z of [-5,-12]){
 const seat=new T.Mesh(new T.BoxGeometry(2.29,.55,.68),new T.MeshBasicMaterial({visible:false}))
 seat.position.set(0,.29,z)
 seat.userData.action=z===-12?'seatBook':'seatMuseum'
 scene.add(seat);targets.push(seat)
 curved(2.28,.074,.635,0,.395,z,.022,wood)
 curved(2.24,.035,.61,0,.348,z,.012,metal)
 for(const x of [-.89,.89]){
 curved(.085,.04,.57,x,.042,z,.016,metal)
 for(const dz of [-.242,.242]){
 curved(.071,.30,.068,x,.193,z+dz,.014,metal)
 curved(.078,.033,.074,x,.308,z+dz,.008,gold)
 curved(.078,.035,.074,x,.025,z+dz,.006,gold)
 }}
 for(const x of [-.762,0,.762]){
 curved(.756,.13,.658,x,.48,z,.054,hide)
 curved(.758,.014,.66,x,.486,z,.007,welt)
 }
 const shade=document.createElement('canvas');shade.width=256;shade.height=256;const ctx=shade.getContext('2d'),g=ctx.createRadialGradient(128,128,20,128,128,128);g.addColorStop(0,'rgba(0,0,0,.65)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,256,256);const shadow=new T.Mesh(new T.PlaneGeometry(3.35,1.32),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.set(0,.044,z);scene.add(shadow)
 }
 // Batch identical, non-interactive architectural cylinders within each room.
 const batches=new Map(),instanceMatrix=new T.Matrix4()
 for(const o of scene.children.filter(o=>o.userData.staticCylinder)){
  const section=o.position.z>12?'Ravenna':o.position.z>4?'Atrio':'Galleria'
  const k=[o.geometry.uuid,o.material.uuid,section].join(':')
  if(!batches.has(k))batches.set(k,[]);batches.get(k).push(o)
 }
 for(const group of batches.values())if(group.length>1){
  const first=group[0],batch=new T.InstancedMesh(first.geometry,first.material,group.length)
  group.forEach((o,i)=>{o.updateMatrix();instanceMatrix.copy(o.matrix);batch.setMatrixAt(i,instanceMatrix);scene.remove(o)})
  batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;batch.computeBoundingSphere();scene.add(batch)
 }
 function applyQuality(mode){
  quality=qualityProfiles[mode]?mode:'medium';profile=qualityProfiles[quality]
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,profile.pixelRatio))
  renderer.shadowMap.enabled=profile.shadows>0
  renderer.shadowMap.needsUpdate=true
  scene.traverse(o=>{
   if(o.isLight&&o.shadow&&o.castShadow&&profile.shadows){
    if(o.shadow.mapSize.x!==profile.shadows){o.shadow.map?.dispose();o.shadow.map=null;o.shadow.mapSize.set(profile.shadows,profile.shadows)}
   }
   if(o.isPoints)o.visible=profile.particles
   if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material]){
    m.needsUpdate=true
    for(const t of Object.values(m))if(t?.isTexture){t.anisotropy=Math.min(profile.anisotropy,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true}
   }}
  })
 }
 applyQuality(quality)
 const keys=new Set();let drag=false,lastX=0,lastY=0,moved=false,active=true;const ray=new T.Raycaster();ray.far=7;const canvas=renderer.domElement;
 let standing=null,guided=false,photoMode=false,shot=null
 function stand(){
   if(!standing)return
   camera.position.copy(standing.pos);yaw=standing.yaw;pitch=standing.pitch
   keys.clear();standing=null;handlers.seated(null);handlers.focus(null)
 }
 function interact(id){
   if(guided||photoMode)return
   if(id!=='seatBook'&&id!=='seatMuseum')return handlers.open(id)
   if(!standing)standing={pos:camera.position.clone(),yaw,pitch}
   const book=id==='seatBook'
   if(document.pointerLockElement)document.exitPointerLock()
   camera.position.set(0,1.29,book?-12:-5)
   yaw=book?0:Math.PI;pitch=book?.005:.06
   keys.clear();handlers.focus(null);handlers.seated(id)
 }
 function pick(x,y){ray.setFromCamera(new T.Vector2(x,y),camera);const hit=ray.intersectObjects(targets,false)[0];if(hit&&hit.distance<7)interact(hit.object.userData.action);}
 function keydown(e){if(!active||guided||e.repeat)return;if(standing&&e.code==="Escape"){stand();return}if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyE'].includes(e.code)){e.preventDefault();keys.add(e.code);if(e.code==='KeyE'&&!photoMode)pick(0,0);}}
 function keyup(e){keys.delete(e.code);}
 function down(e){if(!active||guided)return;drag=true;moved=false;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture?.(e.pointerId);}
 function move(e){if(!active||guided)return;if(document.pointerLockElement===canvas){yaw-=e.movementX*.0022;pitch-=e.movementY*.0022;}else if(drag){const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>2)moved=true;yaw-=dx*.004;pitch-=dy*.004;lastX=e.clientX;lastY=e.clientY;}pitch=clamp(pitch,-1.15,1.15);}
 function up(e){if(!drag)return;drag=false;if(!moved&&active&&!guided&&!photoMode&&document.pointerLockElement!==canvas){let r=canvas.getBoundingClientRect();pick((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));}}
 window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',()=>keys.clear());canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',()=>drag=false);
 canvas.addEventListener('click',()=>{if(!guided&&!photoMode&&document.pointerLockElement===canvas)pick(0,0)});
 const resize=()=>{renderer.setSize(host.clientWidth,host.clientHeight);camera.aspect=host.clientWidth/Math.max(1,host.clientHeight);camera.updateProjectionMatrix();};const ro=new ResizeObserver(resize);ro.observe(host);resize();
 let raf,prev=performance.now(),lastHUD=0,lastZone='Atrio';const forward=new T.Vector3(),right=new T.Vector3(),future=new T.Vector3();
 function frame(now){if(!alive)return;raf=requestAnimationFrame(frame);if(!active||document.hidden){prev=now;return;}if(now-prev<1000/profile.fps-1)return;const dt=Math.min(.075,(now-prev)/1000);prev=now;
 if(guided&&shot){
  // The guided camera uses the narration clock supplied by TourStage.
  const eased=shot.t*shot.t*(3-2*shot.t)
  camera.position.lerpVectors(shot.from,shot.to,eased)
  camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0)
  animate(now,camera.position)
 }else if(active){camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));let dx=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0),dz=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);future.copy(camera.position).addScaledVector(forward,dz*dt*3).addScaledVector(right,dx*dt*3);future.x=clamp(future.x,-5.08,5.08);future.z=clamp(future.z,-18.1,25.1);for(const doorway of [4,12])if(Math.abs(future.z-doorway)<.65&&Math.abs(future.x)>2.17){if(Math.abs(camera.position.z-doorway)<.65)future.x=camera.position.x;else future.z=camera.position.z;}
 const blocked=(x,z)=>Math.abs(future.x-x)<(z===6.4?1.19:z===-15.3?1.18:1.42)&&Math.abs(future.z-z)<(z===-15.3?1.06:.9); if((Math.abs(Math.abs(future.x)-3.02)<.58&&future.z<-17.48)||(Math.abs(Math.abs(future.x)-4.7)<.58&&Math.abs(future.z-10.94)<.58)||scanBlocked(future.x,future.z)||(Math.abs(future.x)<1.81&&Math.abs(future.z+8.5)<1.61)||(Math.abs(Math.abs(future.x)-3.63)<.5&&Math.abs(future.z-3.36)<.48)||blocked(0,6.4)||blocked(0,-5)||blocked(0,-12)||blocked(0,-15.3)){future.x=camera.position.x;future.z=camera.position.z;}sound.walk(now,!standing&&future.distanceToSquared(camera.position)>.000001,animate(now,camera.position));if(!standing){future.y=1.67+tombFloor(future.x,future.z);camera.position.copy(future);}}
 if(now-lastHUD>200){lastHUD=now;ray.setFromCamera(new T.Vector2(0,0),camera);const hit=ray.intersectObjects(targets,false)[0];handlers.focus(hit&&hit.distance<7?hit.object.userData.action:null);const zone=camera.position.z>12?'Ravenna':camera.position.z>4?'Atrio':'Galleria';if(zone!==lastZone){lastZone=zone;handlers.position(zone);queue.prioritize(zone)}}if(active)renderer.render(scene,camera);}
 raf=requestAnimationFrame(frame);
 function pose(i){
  // Guided Ravenna stop: face the authentic tomb photograph on the left wall at (-5.72, 2.46, 15.9).
  if(i===11)return {x:-1.65,z:15.9,yaw:Math.PI/2,pitch:.19}
  if(i===12)return {x:0,z:-6.65,yaw:0,pitch:-.40}
  const [side,z]=poses[i]||[0,0]
  return {x:side*1.72,z:i===6?9.5:i===7?-13.54:i===5?-16.59:z,yaw:-side*Math.PI/2,pitch:i===7?-.20:i===5?.63:i===6?.07:.09}
 }
 function tourShot(i){
  stand();guided=true;keys.clear();drag=false;handlers.focus(null)
  if(document.pointerLockElement)document.exitPointerLock()
  const p=pose(i);yaw=p.yaw;pitch=p.pitch
  const to=new T.Vector3(p.x,1.67,p.z),from=to.clone()
  // Short approach within the known clear viewing area, never through a wall.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(!reduced){const distance=i===7||i===12||i===11?.16:.36;from.x+=Math.sin(yaw)*distance;from.z+=Math.cos(yaw)*distance}
  shot={from,to,t:reduced?1:0,reduced};camera.position.copy(from);camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0)
  const zone=p.z>12?'Ravenna':p.z>4?'Atrio':'Galleria';queue.prioritize(zone)
 }
 return {stand,interact,tourShot,tourPause(){},tourTime(seconds){if(shot)shot.t=shot.reduced?1:Math.min(1,Math.max(0,seconds)/4.5)},endTour(){guided=false;shot=null;keys.clear();drag=false},
 photoMode(v){photoMode=v;keys.clear();if(v&&document.pointerLockElement)document.exitPointerLock()},
 capture(){camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);renderer.render(scene,camera);return canvas.toDataURL('image/png')},
 setQuality:applyQuality,retryAssets(){queue.retryFailed()},active(v){active=v;keys.clear();if(!v&&document.pointerLockElement)document.exitPointerLock();},key(k,v){if(v)keys.add(k);else keys.delete(k)},lock(){if(active)canvas.requestPointerLock?.()},where(){return [camera.position.x,camera.position.z,yaw]},visit(i){
 stand()
 if(i===11){camera.position.set(0,1.67,16.3);yaw=Math.PI;pitch=0;return}
 if(i===12){camera.position.set(0,1.67,-6.65);yaw=0;pitch=-.40;return}
 if(i===9||i===10){
   camera.position.set(1.85,1.67,i===9?-5:-12);yaw=Math.PI/2;pitch=-.4
   interact(i===9?'seatMuseum':'seatBook');return
 }
 
 const p=pose(i);camera.position.set(p.x,1.67,p.z);yaw=p.yaw;pitch=p.pitch;
 },go(zone){stand();camera.position.set(zone==='Atrio'?-1.1:0,1.67,zone==='Atrio'?9.5:1);yaw=zone==='Atrio'?.4:0;pitch=0;},dispose(){alive=false;queue.dispose();cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);renderer.dispose();canvas.remove();}};
}
