import * as T from 'three'

// Card artwork uses a 400 × 600 grid, with the top edge toward the lanyard.
function artwork(octopus){
 const canvas=document.createElement('canvas')
 canvas.width=400;canvas.height=600
 const c=canvas.getContext('2d')
 function box(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function path(color,d){c.fillStyle=color;c.fill(new Path2D(d))}
 function text(value,x,y,size){
  c.fillStyle='#293f4c';c.font='bold '+size+'px sans-serif';c.fillText(value,x,y)
 }
 if(octopus){
  const colors=['#66aaa7','#92c9bf','#ed9fac','#7796b5','#777fa9','#49b8a5']
  for(let i=0;i<4;i++){
   box(colors[i],i*100,0,100,600)
   box(colors[i+2],i*100,430,100,170)
  }
  box('#9a94bf',0,220,75,210);box('#f4c0b8',100,235,100,195)
  box('#80b9b7',300,205,42,225);box('#497eb4',80,430,58,170)
  const gradient=c.createLinearGradient(0,220,400,390)
  gradient.addColorStop(0,'#3672b6');gradient.addColorStop(.55,'#325ba2');gradient.addColorStop(.6,'#48bba4')
  c.fillStyle=gradient
  c.fill(new Path2D('M18 107 Q35 240 235 311 Q387 364 387 512 L369 537 Q367 425 219 377 Q32 301 14 167Z'))
  path('#f6a44c','M14 167 L18 81 55 37 103 26 159 37 202 76 231 151 250 402 271 490 310 533 350 540 383 505 371 545 346 565 298 568 254 541 222 493 207 430 211 248 196 159 161 99 118 73 73 67 39 85Z')
 }else{
  box('#fff6df',0,0,400,600);box('#ed7995',0,0,400,47)
  path('#f5d791','M140 600L400 337V600Z')
  box('#bcd0d8',31,83,165,230)
  // Pinstriped shirt, folded collar and neck.
  path('#eef3f5','M31 313V271L86 245H142L196 271V313Z')
  for(let x=38;x<196;x+=14){
   const y=248+Math.max(0,Math.abs(x-114)-25)*.47
   box('#98b1c5',x,y,3,313-y)
  }
  path('#e4a77e','M88 224H140V257L114 282 88 257Z')
  path('#d0dfea','M87 239L114 282 81 267 68 279 72 252ZM141 239L114 282 147 267 160 279 156 252Z')
  path('#fff','M87 239L114 282 79 255ZM141 239L114 282 149 255Z')
  // Portrait and side-swept hair.
  path('#e8ac85','M72 175Q49 164 63 202L78 214H151L165 202Q179 164 156 175Z')
  path('#f6c39c','M68 140H160V203L150 226 129 246 114 250 99 246 78 226 68 203Z')
  path('#edb38a','M68 163L81 212 99 238 114 250 99 246 78 226 68 203Z')
  path('#23262b','M68 195L59 149 66 124 84 108 119 101 139 109 152 113 166 134 168 154 159 195 153 165 139 139 108 160 121 137 88 158 98 141 75 163Z')
  path('#393c41','M59 149L66 124 84 108 104 105 81 126 73 147Z')
  path('#33363a','M121 102L139 109 152 113 166 134 145 125 137 129Z')
  path('#d99172','M114 182L107 205 120 205 113 201Z')
  path('#ad6454','M94 214Q114 219 134 214Q114 238 94 214')
  path('#fffdf6','M97 216Q114 219 131 216Q114 232 97 216')
  c.strokeStyle='#302d2b';c.lineWidth=3.4;c.lineCap='round'
  c.stroke(new Path2D('M79 170Q90 163 103 169M125 169Q138 163 149 170M84 187Q91 181 98 187M130 187Q137 181 144 187'))
  c.lineWidth=3
  for(const x of [90,138]){
   c.beginPath();c.arc(x,185,18,0,2*Math.PI);c.stroke()
  }
  c.stroke(new Path2D('M108 182Q114 178 120 182M72 181L65 173M156 181L163 173'))
  box('#e87591',222,103,110,23)
  for(const [i,w] of [125,70,125,114].entries())box('#acb4b5',222,168+i*32,w,14)
  text('Samuel Wong',31,380,45);text('Product Design',32,427,25)
  for(let x=32,i=0;x<252;i++){
   const w=[4,8,2,5,2,3,7][i%7];box('#364652',x,508,w,56);x+=w+4
  }
  box('#f49c64',281,474,88,90)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}

export function makeBadge(root,{obj,group}){
 function card(parent,w,h,y,depth,color,map){
  const a=w/2,b=h/2,r=.022
  const shape=new T.Shape([[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]].map(([x,y])=>new T.Vector2(x,y)))
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
  const uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/w+.5,uv.getY(i)/h+.5)
  const edge=new T.MeshStandardMaterial({color})
  const mesh=new T.Mesh(geo,map?[new T.MeshStandardMaterial({map}),edge]:edge)
  mesh.rotation.x=-Math.PI/2;mesh.position.y=y
  mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
 }
 const holder=group(-.253,0,.298,0,root)
 card(holder,.538,.774,0,.024,0xbfcad2)
 const badge=group(0,0,.038,0,holder)
 card(badge,.473,.634,.024,.009,0xddd6c9,artwork(false))
 card(group(.298,0,.305,-.095,root),.396,.607,0,.016,0x529eab,artwork(true))

 // Faceted ribbon folded back on itself, with a raised outer edge.
 const ribbon=[[-.253,-.29],[-.253,-.48],[-.22,-.59],[-.14,-.665],[-.025,-.68],[.125,-.63],[.29,-.51],[.391,-.37],[.413,-.241],[.365,-.154],[.28,-.13],[.19,-.18],[.14,-.295],[.094,-.45],[.026,-.551],[-.045,-.583],[-.138,-.569],[-.207,-.493],[-.253,-.33]]
 function strip(points,width,y,depth,colors){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i]
   const piece=obj(root,colors[i%colors.length],(x+u)/2,y,(z+v)/2,width,depth,Math.hypot(u-x,v-z)+width*.22)
   piece.rotation.y=Math.atan2(u-x,v-z)
  }
 }
 strip(ribbon,.069,.027,.032,[0xf08099])
 const metal=0xaeb9c2
 obj(root,metal,-.253,.041,-.383,.083,.041,.077)
 const clip=[[-.29,-.315],[-.306,-.301],[-.303,-.268],[-.276,-.244],[-.23,-.244],[-.203,-.268],[-.2,-.301],[-.216,-.315],[-.29,-.315]]
 strip(clip,.012,.042,.016,[metal,0x85919c])
 obj(root,0x838d98,-.253,.043,-.199,.032,.028,.099)
 obj(root,metal,-.253,.061,-.213,.043,.015,.049)
 obj(root,0x66727d,-.253,.026,-.036,.121,.006,.026)
 strip([[-.253,-.168],[-.284,-.089],[-.281,-.042],[-.255,-.026],[-.226,-.041],[-.222,-.087],[-.253,-.168]],.013,.045,.017,[metal,0x8c979e])
}
