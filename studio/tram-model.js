import * as T from 'three'
import {skin,glaze,loadArtwork} from './tram-art.js'

// Local model units follow the elevation drawing, measured up from the rail.
// Positive Z is the driving end. Both sizes use the same exterior.
export async function addTrams(tram,souvenir,signal){
 await loadArtwork()
 if(signal.aborted)return
 tram120(tram)
 tram120(souvenir,true)
}

function tram120(root,mini=false){
 const car=new T.Group()
 car.scale.setScalar(.00735)
 root.add(car)
 const green=0x28563f,coal=0x373631,brass=0xb29667,ivory=0xe7e1cf
 const parts=new Map()
 function solid(color,x,y,z,w,h,d,geo='box',rx=0,rz=0){
  const matrix=new T.Matrix4().compose(new T.Vector3(x,y,z),
   new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),new T.Vector3(w,h,d))
  if(!parts.has(geo))parts.set(geo,[])
  parts.get(geo).push([matrix,new T.Color(color)])
 }
 function wall(x,z,angle){
  const p=new T.Group()
  p.position.set(x,0,z);p.rotation.y=angle;car.add(p)
  return p
 }
 // Structural cross sections and floors, recessed from the paint surface.
 for(const [y,h,c] of [[46,13,coal],[90,79,green],[212,9,coal],[247,65,green],[373,10,green]]){
  solid(c,0,y,0,164,h,y<150?393:546)
 }
 solid(coal,0,378,0,172,5,550)
 solid(0x655f50,0,382,0,155,4,525)
 for(const s of [-1,1]){
  solid(coal,0,32,s*87,135,20,35)
  solid(0x55514a,s*67,28,0,8,10,280)
  solid(0x252622,s*68,18,0,7,5,134)
  solid(coal,s*68,21,s*138,10,32,12)
  solid(coal,s*68,35,s*120,12,12,31,'box',s*.48)
  solid(coal,s*73,36,0,10,12,303)
  for(const z of [-87,87]){
   solid(0x242421,s*71,29,z,57,16,57,'wheel',0,Math.PI/2)
   solid(0x59564e,s*80,29,z,40,5,40,'wheel',0,Math.PI/2)
   solid(0x252524,s*83,29,z,34,4,34,'wheel',0,Math.PI/2)
   solid(0x625e55,s*86,29,z,19,5,19,'wheel',0,Math.PI/2)
  }
  const side=wall(s*85,0,s*Math.PI/2)
  const {panel,finishSkin}=skin(side,'side',550)
  // The opposite flank has the boarding stairs at the opposite end.
  if(s<0)side.scale.x=-1
  panel(-275,275,292,307)
  panel(-275,275,378,462)
  panel(-207,194,530,617)
  panel(-275,-207,530,641)
  panel(257,275,459,639)
  panel(194,257,635,644)
  panel(-275,-254,459,530)
  panel(-211,-196,459,530)
  panel(123,194,459,530)
  function windowRow(openings,top,split,bottom,start,end){
   let last=start
   for(const [a,b] of openings){
    panel(last,a,top,bottom)
    panel(a,b,split-4,split+4)
    const z=-(a+b)/2
    solid(brass,s*84,668-(top+bottom)/2,z,2,bottom-top,1.7)
    last=b
   }
   panel(last,end,top,bottom)
  }
  windowRow([[-260,-212],[-196,-146],[-132,-80],[-66,-12],[2,56],[71,125],[138,184],[199,261]],307,325,378,-275,275)
  windowRow([[-196,-145],[-132,-80],[-66,-12],[2,56],[71,119]],462,480,530,-196,123)
  finishSkin()
  glaze(side,541,307,378,-2)
  glaze(side,315,462,530,-2)
  for(const z of [-245,-220,215,245])solid(0xc3bcb0,s*81,119,z,3,174,2)
  solid(green,s*78,75,231,9,89,48)
  for(let j=0;j<3;j++)solid(coal,s*(75-15*j),39+j*9,-225,16,7,60)
  // Curved end plates with individual open windscreens.
  const end=wall(0,s*275,s===1?0:Math.PI)
  const face=skin(end,s===1?'front':'rear',172)
  const upper=s===1?319:313,lower=s===1?469:460
  face.panel(-86,86,291,upper)
  face.panel(-86,86,378,lower)
  face.panel(-86,86,531,645)
  for(const [a,b] of [[-86,-78],[-40,-33],[33,41],[78,86]]){
   face.panel(a,b,upper,378);face.panel(a,b,lower,531)
  }
  for(const [a,b] of [[upper,378],[lower,531]]){
   face.panel(-33,33,a+19,a+23)
   face.panel(-1,1,a,b)
  }
  face.finishSkin()
  glaze(end,164,upper,378,0)
  glaze(end,164,lower,531,0)
  for(const j of [-1,1]){
   solid(0x44372b,j*35,319,s*279,4,63,5)
   solid(0x44372b,j*35,168,s*279,4,66,5)
  }
  solid(green,0,379,s*275,172,6,16)
  solid(coal,0,41,s*277,169,13,16)
  if(s===1)for(const j of [-1,1]){
   solid(coal,j*92,186,s*281,19,3,3)
   solid(0x413f39,j*99,181,s*282,9,17,6)
  }
  if(!mini){
   for(let i=-3;i<=3;i++){
    solid(0x795038,s*48,227,i*61,49,29,6)
    solid(0x96643f,s*48,216,i*61+13,49,6,27)
    if(Math.abs(i)<3)solid(0x744b35,s*48,155,i*61,49,31,7)
   }
   solid(brass,s*32,316,0,3,3,496)
   for(let z of [-175,0,175])solid(brass,s*32,318,z,3,104,3)
  }
 }
 solid(coal,0,12,283,148,4,5)
 for(let i=-2;i<=2;i++)solid(coal,i*34,21,283,3,19,3)
 const sign=skin(wall(0,264,0),'route',85)
 sign.panel(-42.5,42.5,249,279);sign.finishSkin()
 solid(ivory,0,404,240,84,29,46)
 for(let j=-3;j<=3;j++)solid(0x69685f,j*10,419,240,3,2,33)
 solid(coal,0,78,289,31,6,31,'wheel',Math.PI/2)
 solid(0x858479,0,78,293,22,5,22,'wheel',Math.PI/2)
 solid(ivory,0,78,296,10,3,10,'wheel',Math.PI/2)
 solid(coal,0,389,0,38,13,73)
 solid(coal,0,445,-117,5,260,5,'box',-1.176)
 solid(coal,0,495,-237,12,12,12,'wheel',0,Math.PI/2)
 solid(coal,0,439,-237,1.5,117,1.5,'box',-.31)
 const material=new T.MeshStandardMaterial({flatShading:true,roughness:.72})
 for(const [type,list] of parts){
  const geo=type==='box'?new T.BoxGeometry():new T.CylinderGeometry(.5,.5,1,16)
  const mesh=new T.InstancedMesh(geo,material,list.length)
  list.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c)})
  mesh.castShadow=mesh.receiveShadow=true;car.add(mesh)
 }
}
