import {makeMouse} from './mouse.js'
import {makeIMac} from './imac.js'
import {makeLatte} from './latte.js'
import {tram120} from './tram-model.js'
import { settings, uniforms, setupTuning } from './tuning.js'
import land from './land.json'
import * as T from 'three'
const $=s=>document.querySelector(s),host=$('section'),r=new T.WebGLRenderer({antialias:true,alpha:false})
host.append(r.domElement)
r.setPixelRatio(Math.min(devicePixelRatio,2))
r.shadowMap.enabled=true
r.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,90)
scene.background=new T.Color(0xf6f1e6)
const V=(...a)=>new T.Vector3(...a)
const sun=new T.DirectionalLight(0xffe4c5,2.25)
sun.position.set(-7,9,3);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:25})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.008;sun.shadow.bias=-.00015
const sky=new T.HemisphereLight(0xfff4e4,0xf1bb91,1.65)
scene.add(sun,sky)
let seed=731
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const ink=0x323331,wood=0x955832,oak=0xc58b55,dark=0x603b2a,white=0xffedca,red=0xe75029,green=0x246c5a,blue=0x47687d,gold=0xe4a345
const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(.55,1),round=new T.CylinderGeometry(.5,.5,1,24),tip=new T.ConeGeometry(.5,1,5)
const mat=new T.MeshStandardMaterial({flatShading:true,roughness:.84})
function group(x,y,z,a=0,p=scene){let g=new T.Group();g.position.set(x,y,z);g.rotation.y=a;p.add(g);return g}
function obj(p,c,x,y,z,w,h,d,geo=cube,rz=0,rx=0){
 let m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,0,rz);m.userData.tint=c;p.add(m);return m
}
function label(p,str,x,y,z,w,h,color='#36332e',front=false){
 let c=document.createElement('canvas');c.width=512;c.height=128;let a=c.getContext('2d');a.fillStyle=color;a.textAlign='center';a.font='bold 86px monospace';a.fillText(str,256,96,505)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.position.set(x,y,z);if(!front)m.rotation.x=-Math.PI/2;p.add(m)
}
const room=group(0,0,0),desk=group(0,1.6,0),street=group(0,0,0)
for(let i=0;i<25;i++)obj(room,[0x95643e,0xa06b45,0xae7851][i%3],0,-.06,-4+i*.36,10,.12,.356)
obj(room,0xe5c9a6,0,3,-3.3,10,6,.16)
for(let [y,h] of [[.78,1.56],[5.6,1]])obj(room,0xe3c5a0,-4.55,y,.4,.16,h,8)
for(let z of [-3,3.8])obj(room,0xe3c5a0,-4.55,3.3,z,.16,3.7,1.2)
for(let z of [-2.45,.9,3.2])obj(room,dark,-4.45,3.3,z,.16,3.6,.085)
for(let y of [1.57,5.1])obj(room,wood,-4.4,y,.4,.55,.14,6.2)
obj(room,dark,0,.13,-3.17,10,.26,.12)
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
const names=['Work','Writing','Photography','Experiments','Music','Travel'],things=[]
function item(x,z,a){let g=group(x,.006,z,a,desk);things.push(g);return g}
let g=item(-2.24,1.29,.09)
obj(g,0x827b6b,0,.045,0,1.68,.09,1.29)
for(let [x,z,n] of [[-.32,.16,2],[.26,-.19,4]]){
 const h=n*.27
 obj(g,0xe9d5b3,x,h/2+.09,z,.68,h,.65)
 obj(g,0xc0a989,x,h+.1,z,.59,.025,.56)
 obj(g,white,x,h+.16,z,.18,.13,.17)
 for(let j=0;j<n;j++)for(let k=-1;k<=1;k++){
 obj(g,ink,x+.19*k,.24+j*.27,z+.33,.126,.16,.02)
 obj(g,blue,x+.35,.24+j*.27,z+.19*k,.02,.16,.13)
 }}
for(let i=0;i<3;i++)obj(g,white,.24+i*.18,.16,.43,.14,.14,.14)
g=item(-.19,1.18,-.1)
obj(g,dark,0,.045,0,1.62,.09,1.17)
for(let s of [-1,1]){
 obj(g,white,s*.385,.11,0,.756,.086,1.1,cube,-s*.044)
 for(let j=0;j<9;j++)obj(g,0xbaa991,s*.38,.175,j*.09-.29,.29+rand()*.31,.003,.009)
}
label(g,'NOTES',-.4,.182,-.42,.47,.14)
let pen=group(.55,.21,.05,-.21,g)
obj(pen,gold,0,0,0,.065,.065,.92)
obj(pen,red,0,0,.46,.067,.067,.09)
obj(pen,dark,0,0,-.52,.064,.16,.064,tip,0,-Math.PI/2)
g=item(-2.27,-.22,.035)
obj(g,ink,0,.13,0,1.82,.26,1.27)
obj(g,0xfff5cd,0,.27,0,1.68,.04,1.12)
const covers=__ALBUM_COVERS__
const loader=new T.TextureLoader()
// Stable irregular triangles in photo space, with a single ink tone per face.
function slideMaterial(map,portrait=false){
 return new T.ShaderMaterial({
  uniforms:{...uniforms,portrait:{value:portrait},photoMap:{value:map}},
  vertexShader:`
   varying vec2 photoUV, originalUV;
   void main(){
    photoUV=uv;originalUV=position.xy/vec2(.42,.28)+.5;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform sampler2D photoMap;
   uniform float softness,levels,warmth,strength,columns,jitter;
   uniform int tileShape;
   // Nearest centers on a square, rotated square or staggered triangular lattice.
   vec2 tileUV(vec2 uv){
    vec2 size=vec2(columns,columns*2./3.);
    mat2 rotation=tileShape==2 ? mat2(.707107,.707107,-.707107,.707107) : mat2(1.);
    vec2 p=rotation*((uv-.5)*size);
    float pitch=tileShape==3 ? .8660254 : 1.;
    vec2 base=floor(p/vec2(1.,pitch)+.5);
    float best=10.;
    vec2 center=base;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
     vec2 id=base+vec2(float(x),float(y));
     vec2 q=vec2(id.x,id.y*pitch);
     if(tileShape==3)q.x+=.5*mod(id.y,2.);
     vec2 noise=fract(sin(vec2(dot(id,vec2(23.,71.)),dot(id,vec2(91.,31.))))*4375.3);
     q+=(noise-.5)*jitter*.006;
     float d=dot(p-q,p-q);
     if(d<best){best=d;center=q;}
    }
    return (center*rotation)/size+.5;
   }
   uniform bool portrait;
   varying vec2 photoUV, originalUV;
   vec2 orient(vec2 v){
    return portrait ? vec2(1.-v.y,v.x) : v;
   }
   void main(){
    vec3 rgb=textureLod(photoMap,orient(tileShape==0 ? photoUV : tileUV(originalUV)),softness).rgb;
    vec3 pigment=sqrt(rgb);
    pigment=floor(pigment*levels+.5)/levels;
    vec3 tint=vec3(1.)-vec3(0.,.0008,.0022)*warmth;
    gl_FragColor=vec4(mix(texture2D(photoMap,orient(originalUV)).rgb,pigment*pigment*tint,strength*.01),1.);
    #include <colorspace_fragment>
   }`
 })
}
function slideGeometry(){
 if(settings.shape!=='Triangles')return new T.PlaneGeometry(.42,.28)
 const cols=settings.columns,rows=cols*2/3,stride=cols+1
 const geom=new T.PlaneGeometry(.42,.28,cols,rows)
 const p=geom.attributes.position
 // Repeat the same displacement pattern when a slider is moved back.
 let state=731
 const offset=()=>((state=state*16807%2147483647)/2147483647-.5)*settings.jitter*.0042/cols
 for(let i=0;i<p.count;i++){
  if(i%stride!==0 && i%stride!==cols)p.setX(i,p.getX(i)+offset())
  if(i>=stride && i<p.count-stride)p.setY(i,p.getY(i)+offset())
 }
 const flat=geom.toNonIndexed()
 const uv=flat.attributes.uv
 for(let i=0;i<uv.count;i+=3){
  const x=(flat.attributes.position.getX(i)+flat.attributes.position.getX(i+1)+flat.attributes.position.getX(i+2))/(3*.42)+.5
  const y=(flat.attributes.position.getY(i)+flat.attributes.position.getY(i+1)+flat.attributes.position.getY(i+2))/(3*.28)+.5
  for(let j=0;j<3;j++)uv.setXY(i+j,x,y)
 }
 return flat
}
let facets=slideGeometry()
const photos=[]
const slides=covers.map(({url},i)=>{
 const holder=group((i%3-1)*.535,.323,i<3?-.26:.26,rand()*.09-.045,g)
 obj(holder,0xfaf2df,0,.012,0,.485,.024,.395)
 obj(holder,ink,0,.025,0,.431,.003,.29)
 const map=loader.load(url)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
 const photo=new T.Mesh(facets,slideMaterial(map))
 photo.position.y=.028;photo.rotation.x=-Math.PI/2
 photos.push(photo)
 holder.add(photo)
 label(holder,'0'+(i+1),-.182,.026,.172,.046,.042)
 return holder
})
setupTuning(()=>{
 const previous=facets
 facets=slideGeometry()
 for(const photo of photos)photo.geometry=facets
 previous.dispose()
})
let raised=-1
obj(g,red,.77,.12,.645,.1,.06,.02)
g=item(1.95,1.17,.08)
obj(g,green,0,.027,0,2.12,.054,1.45)
for(let j=-10;j<=10;j++)obj(g,0x71a18a,j*.1,.056,0,.005,.003,1.38)
for(let j=-7;j<=7;j++)obj(g,0x71a18a,0,.056,j*.1,2.02,.003,.005)
for(let j=0;j<4;j++){
 let f=group(j%2?.45:-.47,.07,j<2?-.29:.26,rand()-.5,g)
 obj(f,0xe8b77d,0,.02,0,.61,.04,.33)
 obj(f,0xe9c693,.22,.165,0,.042,.4,.33,cube,-.38)
}
obj(g,0xd6d0b9,-.27,.12,.55,1.29,.05,.105)
// 05 · Component cassette deck
g=item(-2.33,-1.52,.09)
const slate=0x496071,silver=0xbcbcb0,charcoal=0x292a29
const rim=new T.CylinderGeometry(.5,.5,1,12)
function dial(x,y,z,d,c,h=.016){
 obj(g,c,x,y,z,d,h,d,rim,0,Math.PI/2)
}
obj(g,slate,0,.424,0,.8,.832,.54)
obj(g,silver,0,.427,.274,.762,.814,.047)
for(const s of [-1,1]){
 const x=s*.666
 obj(g,slate,x,.435,0,.515,.87,.56)
 obj(g,charcoal,x,.423,-.285,.46,.794,.024)
 obj(g,0x141514,x,.68,-.301,.22,.055,.014)
 for(let j=0;j<5;j++)obj(g,ink,x,.23+j*.034,-.302,.29,.016,.01)
 obj(g,silver,x,.671,.289,.21,.21,.023)
 for(const [y,d] of [[.29,.438],[.67,.17]]){
  dial(x,y,.312,d,silver,.046)
  dial(x,y,.339,d*.86,charcoal)
  dial(x,y,.352,d*.7,0x42413c)
  obj(g,0x272724,x,y,.373,d*.34,d*.34,d*.24,ball)
  for(let k=0;k<4;k++){
   const a=k*Math.PI/2+.785
   dial(x+Math.cos(a)*d*.47,y+Math.sin(a)*d*.47,.34,.016,ink)
  }
 }
 obj(g,silver,s*.325,.938,0,.034,.23,.056)
 obj(g,ink,s*.325,.85,0,.065,.03,.085)
 obj(g,silver,s*.325,1.04,0,.056,.052,.06)
 obj(g,silver,s*.215,.86,.15,.08,.052,.08,round)
}
obj(g,slate,0,1.052,0,.605,.076,.081)
obj(g,charcoal,-.075,.707,.305,.455,.108,.022)
for(let j=0;j<29;j++)obj(g,white,-.275+j*.014,.717,.32,.004,j%4?.015:.031,.004)
obj(g,red,.046,.708,.324,.008,.083,.006)
obj(g,red,.196,.709,.317,.045,.1,.031)
dial(.297,.708,.326,.093,ink,.047);dial(.297,.708,.355,.081,silver)
obj(g,0x395548,0,.405,.313,.65,.404,.03)
obj(g,white,0,.405,.337,.578,.335,.032)
obj(g,charcoal,0,.405,.357,.414,.176,.018)
obj(g,0xc26943,0,.344,.369,.392,.032,.01)
for(let x of [-.11,.11]){dial(x,.424,.373,.104,0x998f81);dial(x,.424,.384,.07,ink)}
obj(g,ink,0,.116,.314,.638,.089,.034)
for(let j=0;j<6;j++)obj(g,silver,(j-2.5)*.105,.119,.347,.094,.067,.061)
obj(g,ink,0,.28,-.279,.49,.29,.02)
obj(g,slate,0,.28,-.29,.47,.27,.012)
for(let j=0;j<6;j++)obj(g,ink,.14,.52+j*.03,-.278,.213,.014,.013)
for(let j=0;j<3;j++)obj(g,ink,.44,.045,-.42+j*.032,1,1,1,new T.TorusGeometry(.135,.012,5,18)).scale.set(1.57,.26,1)
obj(g,silver,0,.795,-.284,.64,.023,.028)
obj(g,ink,0,.851,.147,.26,.022,.064)
// 06 · Faceted atlas with public-domain Natural Earth 1:110m land outlines
g=item(2.28,-1.32,0)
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
label(things[3],'CUTTING MAT',.58,.061,.59,.6,.13,'#ecdeb1')
for(let i=0;i<12;i++)obj(things[3],ink,-.84+i*.1,.149,.55,.012,.005,i%2?.035:.067)
for(let i=0;i<9;i++)obj(things[1],dark,0,.18,i*.111-.44,.13,.023,.022)
const imac=group(0,0,-1.47,0,desk)
makeIMac(imac)
const mouse=makeMouse(imac)
const cup=group(1.65,0,-.164,.07,desk)
const updateSteam=makeLatte(cup)
// Rotate the slide and its sampling coordinates together for a 2:3 print.
const posterMap=loader.load(__FILM_POSTER__)
posterMap.colorSpace=T.SRGBColorSpace
posterMap.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
const poster=new T.Mesh(facets,slideMaterial(posterMap,true))
poster.rotation.z=Math.PI/2
poster.scale.setScalar(5.1)
poster.position.set(2.12,4.35,-3.094)
obj(room,dark,2.12,4.35,-3.155,1.72,2.44,.112)
obj(room,white,2.12,4.35,-3.101,1.615,2.335,.011)
room.add(poster)
photos.push(poster)
obj(room,wood,-1.68,3.27,-2.93,3.15,.13,.54)
for(let i=0;i<11;i++){
 let h=.42+rand()*.38
 obj(room,[red,white,green,blue,dark][i%5],-2.96+i*.19,3.33+h/2,-2.94,.172,h,.34)
}
for(let x of [3.45,4.52])for(let z of [-.2,1])obj(room,dark,x,.6,z,.12,1.2,.12)
obj(room,wood,4,1.2,.4,1.36,.15,1.46)
obj(room,wood,4,1.87,-.28,1.35,1.38,.11)
obj(room,0xe9cc94,4,1.32,.4,1.25,.16,1.35)
const cat=group(3.95,1.48,.43,.64)
obj(cat,0xcc6b23,.09,.11,0,.87,.55,1.04,ball)
obj(cat,0xf39336,-.22,.18,.27,.55,.49,.54,ball)
for(let x of [-.4,-.07]){
 obj(cat,0xc8662b,x,.42,.26,.21,.29,.19,tip)
 obj(cat,ink,x+.02,.21,.49,.072,.019,.024)
}
obj(cat,white,-.18,.08,.48,.22,.13,.15,ball)
obj(cat,0xe99134,.14,.01,.48,.66,.16,.16,ball)
const lamp=group(3.19,0,-.19,1.66,desk)
obj(lamp,ink,0,.05,0,.5,.1,.5,round)
obj(lamp,ink,.12,.62,0,.065,1.18,.065,cube,-.22)
obj(lamp,ink,-.15,1.45,0,.065,.99,.065,cube,.99)
obj(lamp,0x414842,-.63,1.68,0,.57,.39,.57,new T.CylinderGeometry(.22,.5,1,12),-.5)
const light=new T.PointLight(0xffb550,1.5,5)
light.position.set(2.22,3,-.08);scene.add(light)
const anchors=[...things,lamp,cat,cup,imac,mouse],offsets=[.72,.16,.32,.18,.51,.835,1.65,.3,.32,1.01,20]
const points=anchors.map((o,i)=>o.localToWorld(V(i===6?-.62:0,offsets[i],0)))
// Batch fixed pieces per moving assembly.
function batch(root){
 root.updateWorldMatrix(true,true)
 let inverse=root.matrixWorld.clone().invert(),sets=new Map()
 root.traverse(m=>{if(m.userData.tint!==undefined){if(!sets.has(m.geometry))sets.set(m.geometry,[]);sets.get(m.geometry).push(m)}})
 for(const [geo,list] of sets){
 let mesh=new T.InstancedMesh(geo,mat,list.length)
 list.forEach((o,i)=>{mesh.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));mesh.setColorAt(i,new T.Color(o.userData.tint));o.removeFromParent()})
 mesh.receiveShadow=true;mesh.castShadow=root!==street;root.add(mesh)
 }}
;[...slides,earth,things[4],things[5],desk,cat,room,street].forEach(batch)
const ray=new T.Raycaster(),cursor=new T.Vector2()
const warm=new T.Color(0xfff4e4),cool=new T.Color(0x7096ee)
let mode=0,chosen=-1,yaw=0,pitch=0,drag,night=false,playing=false,sound,timer
let target=V(0,1.6,0),aim=target.clone(),angle=0,tilt=.001,span=7.65,desired=span
const info=$('#info'),action=$('#action'),buttons=[]
function resize(){
 let w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h
}
new ResizeObserver(resize).observe(host);resize()
const center=V(0,1.6,0), pointers=new Map()
let zoom=1, moving=true, pinch
const onTable=()=>mode===0 && chosen===-1
const tableSpan=()=>Math.max(7.45,4.72*cam.aspect)/zoom
function setZoom(value){
 zoom=T.MathUtils.clamp(Math.round(value*100),75,250)/100
 $('#scale').value=Math.round(zoom*100)
 $('#percent').value=$('#scale').value+'%'
}
function tool(move){
 moving=move
 $('#move').ariaPressed=move
 $('#tilt').ariaPressed=!move
 info.textContent=move?'Drag to move. Scroll or pinch to zoom.':'Drag to tilt. Top restores the overhead angle.'
}
$('#move').onclick=()=>tool(true)
$('#tilt').onclick=()=>tool(false)
$('#overhead').onclick=()=>{yaw=pitch=0;tool(true)}
$('#fit').onclick=()=>{center.set(0,1.6,0);setZoom(1);$('#overhead').click()}
$('#scale').oninput=e=>setZoom(e.target.valueAsNumber/100)
host.addEventListener('wheel',e=>{
 if(!onTable())return
 e.preventDefault()
 setZoom(zoom*Math.exp(-e.deltaY*(e.deltaMode?.035:.002)))
},{passive:false})
let previousView=0
function view(i){
 if(mode!==2)previousView=mode
 $('#framing').hidden=i!==0
 $('#tuning').hidden=true
 raised=-1;mode=i;chosen=-1;yaw=0;pitch=0
 $('#table').ariaPressed=i===0;$('#room').ariaPressed=i===1;$('#tram').ariaPressed=i===2
 action.hidden=true;info.textContent=i===2?'Tram 120 · Drag to orbit. Esc to return.':i?'Drag to look around. Try the lamp or cat.':'Pick an object or drag to tilt the desk.'
 if(i===0)tool(true)
 buttons.forEach(b=>b.ariaPressed=false)
}
$('#table').onclick=()=>view(0);$('#room').onclick=()=>view(1);$('#tram').onclick=()=>view(mode===2?previousView:2)
function toggle(){
 if(playing){clearInterval(timer);sound.close();playing=false;action.textContent='Play loop';return}
 sound=new AudioContext();let n=0
 function play(){let o=sound.createOscillator(),a=sound.createGain(),t=sound.currentTime;o.frequency.value=[220,330,415,494,370,277,330,247][n++%8];a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(.045,t+.04);a.gain.exponentialRampToValueAtTime(.0001,t+1.55);o.connect(a).connect(sound.destination);o.start();o.stop(t+1.6)}
 play();timer=setInterval(play,430);playing=true;action.textContent='Pause loop'
}
function select(i){
 if(mode===2)view(previousView)
 if(i===6){night=!night;info.textContent=night?'Late shift.':'Afternoon light.';return}
 if(i===7){info.textContent='The studio assistant is sleeping.';return}
 if(i===chosen){view(mode);return}
 view(mode);$('#framing').hidden=true;$('#tuning').hidden=i!==2;chosen=i
 if(i>=8){
  info.textContent=i===10?'Wireless mouse · Drag to look around.':i===9?'iMac · Drag to look around.':'Rosetta latte · Drag to look around.'
  action.hidden=false;action.textContent='Back';action.onclick=()=>view(mode)
  return
 }
 buttons[i].ariaPressed=true
 info.textContent=['Architectural model','Field notes','Slide viewer','Paper studies','Afternoon loop','City walks'][i]
 const path=['work','blog','photo','','','walks'][i]
 action.hidden=false;action.textContent=path?'Open '+names[i]+' ↗':i===4?(playing?'Pause loop':'Play loop'):'Rotate study'
 action.onclick=path?()=>window.open('https://desktopofsamuel.com/'+path,'_blank','noopener'):i===4?toggle:()=>yaw+=1.57
}
names.forEach((s,i)=>{let b=document.createElement('button');b.innerHTML='<small>0'+(i+1)+'</small> '+s;b.onclick=()=>select(i);$('nav').append(b);buttons.push(b)})
const hits=anchors.map((o,i)=>{
 let m=new T.Mesh(new T.BoxGeometry([1.7,1.67,1.85,2.12,1.85,1.36,.62,1.2,.75,2.32,.375][i],[1.25,.29,.36,.32,1.11,1.69,.55,.7,.5,2.16,.18][i],[1.34,1.2,1.3,1.46,.74,1.33,.62,1.24,.72,.59,.49][i]))
 m.position.copy(points[i]);m.rotation.y=o.rotation.y;m.updateMatrixWorld();return m
})
// The keyboard leads to the same close-up as the display.
const accessories=new T.Mesh(new T.BoxGeometry(1.59,.12,.57))
accessories.position.copy(imac.localToWorld(V(-.173,.056,1.09)))
accessories.updateMatrixWorld()
hits.push(accessories)
function raiseSlide(index){
 if(chosen!==2 || index===raised)return
 raised=index
 info.textContent=covers[index]?.title ?? 'Slide viewer'
}
function hit(e){
 if(mode===2)return -1
 const b=host.getBoundingClientRect();cursor.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(cursor,cam)
 if(chosen===2){
  const top=ray.intersectObjects(slides,true)[0]?.object
  raiseSlide(top?slides.indexOf(top.parent):-1)
  if(top)return 2
 }
 const picked=ray.intersectObjects(hits,false)[0]?.object
 return picked===accessories?9:hits.indexOf(picked)
}
function distance(){
 const [a,b]=pointers.values()
 return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
}
host.onpointerdown=e=>{
 host.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pointers.size>1){
  drag=null
  if(onTable())pinch={distance:distance(),zoom}
  return
 }
 drag={x:e.clientX,y:e.clientY,yaw,pitch,center:center.clone(),pan:onTable() && moving}
}
host.onpointermove=e=>{
 if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pinch && pointers.size===2){setZoom(pinch.zoom*distance()/pinch.distance);return}
 if(drag){
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)>5||drag.moved){
   drag.moved=true
   if(drag.pan){
    const unit=tableSpan()/host.clientWidth
    const down=dy/Math.max(.35,Math.cos(tilt))
    center.x=T.MathUtils.clamp(drag.center.x-unit*(dx*Math.cos(angle)+down*Math.sin(angle)),-3.4,3.4)
    center.z=T.MathUtils.clamp(drag.center.z-unit*(down*Math.cos(angle)-dx*Math.sin(angle)),-2.1,2.1)
   }else{
    yaw=drag.yaw+dx*.006
    pitch=drag.pitch+dy*.006
   }
  }
  return
 }
 let i=hit(e);host.style.cursor=i<0?'grab':'pointer';buttons.forEach((b,k)=>b.classList.toggle('hover',k===i))
}
host.onpointerup=host.onpointercancel=e=>{
 pointers.delete(e.pointerId)
 if(e.type==='pointerup'&&drag&&!drag.moved){
  const i=hit(e)
  if(i>=0){if(chosen!==2||raised<0)select(i)}
  else if(!onTable())view(mode)
 }
 drag=null;pinch=null
}
host.onpointerleave=()=>{raiseSlide(-1);buttons.forEach(b=>b.classList.remove("hover"))}

document.onkeydown=e=>{if(e.key==='Escape')view(mode===2?previousView:mode)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
view(0)
let last=0,route=10
function frame(ms){
 let t=ms/1000,dt=Math.min(.1,t-last);last=t
 const k=reduced?1:1-Math.exp(-dt*6),focus=chosen>=0
 slides.forEach((holder,i)=>{
  const bob=reduced?0:.012*Math.sin(t*1.6+i*1.7)
  holder.position.y+=(.333+bob+(raised===i?.109:0)-holder.position.y)*k
  const size=raised===i?1.12:1
  holder.scale.setScalar(holder.scale.x+(size-holder.scale.x)*k)
 })
 const inspect=mode===2
 if(!reduced && !inspect)route=(route+dt*.92)%28
 tram.position.z=inspect?-7.5:route-14
 aim.copy(inspect?V(-7.16,1.24,-7.5):focus?points[chosen]:mode?V(-1.04,2.35,0):center)
 target.lerp(aim,k)
 desired=inspect?Math.max(5.62,4.85*cam.aspect):chosen===10?Math.max(.78,.69*cam.aspect):chosen===9?Math.max(3.14,3.08*cam.aspect):chosen===8?Math.max(.98,.96*cam.aspect):chosen===2?Math.max(2.18,1.56*cam.aspect):chosen===4?Math.max(2.41,1.65*cam.aspect):chosen===5?Math.max(2.15,2.25*cam.aspect):focus?Math.max(3.15,2.38*cam.aspect):mode?Math.max(12,7.9*cam.aspect):tableSpan()
 span+=(desired-span)*k
 angle+=(T.MathUtils.clamp((inspect?1.12:focus?(chosen===10?-.46:chosen===9?.055:chosen===8?.07:chosen===2?.09:chosen===5?-.18:chosen===4?.48:.32):mode?.83:0)+yaw,focus||inspect?-6.4:-.12,focus||inspect?6.4:1.32)-angle)*k
 tilt+=(T.MathUtils.clamp((inspect?1.45:chosen===10?.65:chosen===9?1.32:chosen===8?.69:chosen===2?.32:chosen===4?.84:chosen===5?1.06:focus?.72:mode?1.2:.001)+pitch,.001,inspect?1.57:1.36)-tilt)*k
 // Keep the orthographic iMac orbit inside the walls and nearby desk objects.
 const orbit=1.22+.58*Math.max(0,Math.cos(angle))
 cam.position.setFromSphericalCoords(inspect?2.52:chosen===10?.42:chosen===9?orbit:19,tilt,angle).add(target);cam.lookAt(target)
 cam.right=span/2;cam.left=-cam.right;cam.top=span/2/cam.aspect;cam.bottom=-cam.top;cam.updateProjectionMatrix()
 sun.intensity+=((night?.09:2.25)-sun.intensity)*k;sky.intensity+=((night?.39:1.65)-sky.intensity)*k;sky.color.lerp(night?cool:warm,k);light.intensity+=((night?6:1.5)-light.intensity)*k
 if(!reduced){cat.scale.y=1+.033*Math.sin(t*2);earth.rotation.y+=(-3.26+.19*Math.sin(t*.25)-earth.rotation.y)*k}
 updateSteam(reduced?1.2:t)
 r.render(scene,cam);requestAnimationFrame(frame)
}
frame(0)
