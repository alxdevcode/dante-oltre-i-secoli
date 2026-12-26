// The supplied GLB uses metres, Y up, and faces local +Z.
// Turn the entrance toward the existing Ravenna doorway (-Z).
export const tombPlacement=Object.freeze({x:0,z:21.8,scale:.95,y:0,rotation:Math.PI})
const {scale:s,z:cz}=tombPlacement
const radius=.19/s
const local=(x,z)=>[-x/s,(cz-z)/s]
// Conservative walkable-space colliders, in the unmodified model's coordinates.
// The open portal has ~.96 m of clearance between the iron door leaves.
const solid=[
 [-2.19,-1.31,-2.19,1.99], [1.31,2.19,-2.19,1.99], // lateral walls / pilasters
 [-2.19,2.19,-2.19,-.44], // rear wall, arca, wreath and urn
 [-2.19,-.48,1.55,2.27], [.48,2.19,1.55,2.27], // facade and open door jambs
 [-2.23,-1.10,2.67,3.20], [1.10,2.23,2.67,3.20], // frontal rail and bollards
 [-2.23,-1.86,1.97,2.85], [1.86,2.23,1.97,2.85] // lateral rail
]
export function scanBlocked(x,z){
 const [a,b]=local(x,z)
 return solid.some(([l,r,n,f])=>a>l-radius&&a<r+radius&&b>n-radius&&b<f+radius)
}
// Elevation follows the actual foundation, tread tops and polychrome floor.
export function tombFloor(x,z){
 const [a,b]=local(x,z),u=Math.abs(a),v=Math.abs(b)
 let h=0
 if(u<=2.135&&v<=2.13)h=.13
 if(u<=2.04&&v<=2.05)h=.29
 if(u<=1.99&&v<=1.99)h=.43
 if(u<=1.055&&b>=1.875&&b<=2.845)h=Math.max(h,.218)
 if(u<=1&&b>=1.89&&b<=2.62)h=Math.max(h,.333)
 if(u<=.945&&b>=1.905&&b<=2.395)h=Math.max(h,.448)
 if(u<=1.77&&v<=1.77)h=Math.max(h,.511)
 return h*s
}
