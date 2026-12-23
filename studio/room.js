import {tram120} from './tram-model.js'

export function makeRoom({group,obj,rand,wood,dark,white,red,green,blue,ink}){
  const room=group(0,0,0),desk=group(0,1.6,0),street=group(0,0,0)
  for(let i=0;i<44;i++)obj(room,[0x95643e,0xa06b45,0xae7851][i%3],4.5,-.06,-4+i*.36,18,.12,.356)
  obj(room,0xe5c9a6,4.5,6,-3.3,18,12,.16)
  for(let [y,h] of [[.78,1.56],[8.55,6.9]])obj(room,0xe3c5a0,-4.55,y,.4,.16,h,8)
  for(let z of [-3,3.8])obj(room,0xe3c5a0,-4.55,3.3,z,.16,3.7,1.2)
  for(let z of [-2.45,.9,3.2])obj(room,dark,-4.45,3.3,z,.16,3.6,.085)
  for(let y of [1.57,5.1])obj(room,wood,-4.4,y,.4,.55,.14,6.2)
  obj(room,dark,4.5,.13,-3.17,18,.26,.12)
  obj(street,0x797976,-9,-.6,0,9,.1,45)
  for(let i=-4;i<=4;i++){
   const f=group(-10.99,-.55,i*3,0,street),c=[0xeec197,0xb7c0a7,0xd99279,0xdbccad][i+4&3]
   obj(f,c,-1,4,0,3,8,2.98)
   for(let j=0;j<5;j++){
   obj(f,0xeee1c6,.56,1.52*j+.15,0,.28,.1,3)
   for(let k=-1;k<=1;k++){
   obj(f,0x47606a,.52,1+j*1.52,k*.89,.08,.87,.75)
   obj(f,white,.59,1+j*1.52,k*.89,.05,.89,.04)
   if(rand()>.62)obj(f,0xbcb4a4,.68,.55+j*1.52,k*.89,.32,.29,.55)
   }}
   obj(f,[red,green,blue][(i+6)%3],.83,2.2,1,.45,1.8,.35)
  }
  for(let z of [-.52,.52])obj(street,0xb4ac9a,-7.16+z,-.53,0,.06,.03,45)
  const tram=group(-7.16,-.512,-3)
  tram120(tram)
  obj(street,ink,-7.16,3.13,0,.012,.012,45)
  for(let x of [-3.1,3.1])for(let z of [-1.8,1.8])obj(room,dark,x,.76,z,.23,1.52,.23)
  obj(room,wood,0,1.44,0,6.8,.22,4.2)
  for(let j=0;j<12;j++){
   let z=-1.925+j*.35
   obj(desk,[0xcb905a,0xce935d,0xc78a54,0xd19760][j%4],0,-.025,z,6.8,.05,.348)
   for(let k=0;k<21;k++)obj(desk,k%2?0xbb8050:0xdca16b,rand()*5.6-2.8,.0005,z+rand()*.32-.16,.1+rand(),.001,.003+rand()*.005)
  }
  // Center the seat on the iMac, just clear of the front desk edge.
  const chair=group(0,0,2.95,Math.PI,room)
  for(const x of [-.535,.535])for(const z of [-.6,.6])obj(chair,dark,x,.6,z,.12,1.2,.12)
  obj(chair,wood,0,1.2,0,1.36,.15,1.46)
  obj(chair,wood,0,1.87,-.68,1.35,1.38,.11)
  obj(chair,0xe9cc94,0,1.32,0,1.25,.16,1.35)
  return {room,desk,street,tram,chair}
}
