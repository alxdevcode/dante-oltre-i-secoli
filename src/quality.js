export const qualityProfiles={
 low:{label:'Bassa',pixelRatio:.85,shadows:0,fps:30,anisotropy:1,particles:false},
 medium:{label:'Media',pixelRatio:1.25,shadows:256,fps:45,anisotropy:4,particles:true},
 high:{label:'Alta',pixelRatio:1.65,shadows:512,fps:60,anisotropy:8,particles:true}
}
export function readQuality(){
 try{const saved=localStorage.getItem('dante-quality-v14');if(qualityProfiles[saved])return saved}catch{}
 return (navigator.deviceMemory<=4 || matchMedia('(pointer:coarse)').matches)?'medium':'high'
}
export function saveQuality(mode){try{localStorage.setItem('dante-quality-v14',mode)}catch{}}
