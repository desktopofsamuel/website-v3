import * as T from 'three'
import {tram120} from './tram-model.js'
import land from './land.json'

export function makeGlobe(g,{obj,group,rand,V,wood,dark,ink,round,white,red,oak,blue}){
  const base=new T.CylinderGeometry(.46,.5,1,8)
  obj(g,wood,0,.052,0,.99,.104,.99,base)
  obj(g,0x845334,0,.167,0,.38,.16,.38,new T.CylinderGeometry(.23,.5,1,8))
  obj(g,dark,0,.268,0,.152,.12,.152,base)
  const axis=group(0,.979,0,0,g)
  axis.rotation.z=-.365
  const earth=group(0,0,0,0,axis)
  const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=1024
  const ctx=atlas.getContext('2d')
  ctx.scale(2048/360,1024/180);ctx.translate(180,90)
  ctx.fillStyle='#4785a6';ctx.fillRect(-180,-90,360,180)
  ctx.beginPath()
  for(const polygon of land){
   polygon.forEach(([x,y],j)=>j?ctx.lineTo(x,-y):ctx.moveTo(x,-y));ctx.closePath()
  }
  ctx.lineWidth=.62;ctx.strokeStyle='#356777';ctx.stroke()
  const climate=ctx.createLinearGradient(0,-90,0,90)
  ;['#f2eeda','#9db484','#a7bd72','#dbb57d','#a5bc73','#779d5b','#cb9966','#a9bc7e','#d8d4aa','#eeeeda','#ffffff'].forEach((v,i)=>climate.addColorStop(i/10,v))
  ctx.fillStyle=climate;ctx.fill();ctx.clip()
  for(let i=0;i<3500;i++){
   ctx.fillStyle=i%2?'#fff0c520':'#66523216'
   ctx.beginPath();ctx.arc(rand()*360-180,rand()*180-90,rand()*4,0,7);ctx.fill()
  }
  const texture=new T.CanvasTexture(atlas);texture.colorSpace=T.SRGBColorSpace
  const globe=new T.Mesh(new T.SphereGeometry(.593,28,16),new T.MeshStandardMaterial({map:texture,flatShading:true}))
  globe.castShadow=true;earth.add(globe)
  const pin=group(0,0,0,0,earth)
  pin.position.setFromSphericalCoords(.598,T.MathUtils.degToRad(67.7),T.MathUtils.degToRad(204.17))
  pin.quaternion.setFromUnitVectors(V(0,0,1),pin.position.clone().normalize())
  obj(pin,0xd73822,0,0,.012,.078,.078,.04,round,0,Math.PI/2)
  obj(pin,white,0,0,.039,.029,.026,.01,round,0,Math.PI/2)
  earth.rotation.y=-3.26
  const arc=new T.TorusGeometry(.655,.039,5,14,Math.PI)
  obj(axis,0x61452d,0,0,0,1,1,1,arc,-Math.PI/2)
  for(let s of [-1,1]){
   obj(axis,ink,0,s*.65,0,.041,.152,.041,round)
   obj(axis,wood,0,s*.659,0,.084,.074,.084,base)
  }
  const souvenir=group(-.237,.107,.254,-1.28,g)
  souvenir.scale.setScalar(.065)
  tram120(souvenir,true)
  const photo=group(.224,.211,.259,.13,g)
  photo.rotation.x=-.2
  obj(photo,white,0,0,0,.18,.21,.014)
  obj(photo,blue,0,.012,.009,.15,.15,.007)
  for(let j=0;j<3;j++)obj(photo,[red,oak,white][j],(j-1)*.04,-.024,.017,.035,j===1?.11:.065,.008)
  obj(g,oak,.424,.044,.414,.206,.082,.15)
  obj(g,white,.424,.088,.414,.19,.009,.14)
  obj(g,blue,.424,.094,.414,.112,.005,.082)
  return earth
}
