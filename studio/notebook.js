import * as T from 'three'

const strips=26
export const bindingRows=Array.from({length:9},(_,i)=>i*.111-.44)
function printPost(ctx,post,index){
 // The reverse face reads from the outer edge toward the binding.
 ctx.save()
 ctx.translate(384,0)
 ctx.scale(-1,1)
 ctx.fillStyle='#ffedca'
 ctx.fillRect(0,0,384,550)
 ctx.fillStyle='#98462b'
 ctx.font='bold 20px monospace'
 ctx.fillText('NOTES   /   '+String(index+1).padStart(2,'0'),32,60)
 ctx.fillStyle='#36332e'
 let lines=[]
 for(let size=39;size>=18;size--){
  ctx.font='bold '+size+'px sans-serif'
  lines=['']
  for(const word of post.title.split(/\s+/)){
   const text=(lines.at(-1)+' '+word).trim()
   if(lines.at(-1) && ctx.measureText(text).width>302)lines.push(word)
   else lines[lines.length-1]=text
  }
  if(lines.length*size*1.2<270)break
 }
 const spacing=Math.min(48,270/lines.length)
 lines.forEach((line,i)=>ctx.fillText(line,32,133+i*spacing,302))
 ctx.fillStyle='#aa9272'
 ctx.fillRect(32,421,296,3)
 ctx.font='bold 22px monospace'
 ctx.fillStyle='#665644'
 ctx.fillText(post.date.slice(0,10),32,469)
 ctx.restore()
}
function ruledPaper(index,post){
 const canvas=document.createElement('canvas')
 canvas.width=384;canvas.height=550
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#ffedca'
 ctx.fillRect(0,0,384,550)
 ctx.fillStyle='#baa991'
 for(let j=0;j<9;j++){
  const length=145+(j*67+index*41)%155
  ctx.fillRect((384-length)/2,128+j*45,length,5)
 }
 if(post)printPost(ctx,post,index)
 // Cut slots along the moving edge so the rings pass through every sheet.
 for(const z of bindingRows)ctx.clearRect(0,(z/1.09+.5)*canvas.height-8,42,16)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map,alphaTest:.5,side:post?T.BackSide:T.DoubleSide,roughness:.9})
}

export function makeNotebook(book,pen,posts){
 const count=posts.length?posts.length-1:9
 if(posts.length){
  const first=new T.Mesh(new T.PlaneGeometry(.756,1.09),ruledPaper(0,posts[0]))
  first.rotation.order='YXZ'
  first.rotation.y=Math.PI
  first.rotation.x=Math.PI/2
  first.position.set(-.378,.179,0)
  book.add(first)
 }
 // A final ruled leaf remains on the right even after the last turn.
 const endpaper=new T.Mesh(new T.PlaneGeometry(.756,1.09),ruledPaper(count))
 endpaper.rotation.x=-Math.PI/2
 endpaper.position.set(.378,.183,0)
 endpaper.receiveShadow=true
 book.add(endpaper)
 const sheets=Array.from({length:count},(_,i)=>{
  const sheet=new T.Mesh(new T.PlaneGeometry(.756,1.09,strips,4),ruledPaper(i))
  if(posts.length){
   sheet.material.side=T.FrontSide
   const back=new T.Mesh(sheet.geometry,ruledPaper(i+1,posts[i+1]))
   back.receiveShadow=true
   sheet.add(back)
  }
  sheet.castShadow=sheet.receiveShadow=true
  sheet.visible=false
  book.add(sheet)
  return sheet
 })
 let position=0,goal=0,clearance=0,fan=0,selected=0
 function move(x){
  const slot=T.MathUtils.clamp(.5-x/1.5,0,1)*count
  if(!posts.length){goal=slot;return 0}
  if(Math.abs(slot-selected)>.55)selected=Math.round(slot)
  goal=selected
  return selected
 }
 function settle(){
  if(!posts.length)goal=0
 }
 function update(dt,reduced,focused){
  if(dt && !focused && !clearance && position===goal)return
  if(clearance===1 && position===goal && !fan && focused)return
  const k=reduced?1:1-Math.exp(-dt*15)
  // Clear the pencil before lifting the first sheet, then reverse on exit.
  if(clearance>.95 || reduced)position+=(goal-position)*k
  const aside=focused || Math.abs(position-goal)>.03
  fan=reduced?0:Math.min(1,Math.abs(position-goal)*2)
  clearance+=((aside?1:0)-clearance)*k
  if(Math.abs(position-goal)<.001)position=goal
  if(clearance>.999)clearance=1
  if(!aside && clearance<.002){clearance=0;position=goal;fan=0}
  pen.position.set(.55+.38*clearance,.21+.0025*(count-position)*(1-clearance)-.17*clearance+.13*Math.sin(Math.PI*clearance),.05)
  pen.rotation.y=-.21+.19*clearance
  let rightCovered=false
  sheets.forEach((sheet,i)=>{
   const spread=.5+fan*1.75
   const turn=T.MathUtils.smoothstep(position-i-.5,-spread,spread)
   // Keep the first unturned sheet visible under the moving pages.
   sheet.visible=!rightCovered
   if(turn===0)rightCovered=true
   if(!sheet.visible)return
   const geometry=sheet.geometry,p=geometry.attributes.position
   const bend=Math.sin(Math.PI*turn)
   // Integrate tangents from the binding, preserving the length of each paper strip.
   for(let row=0;row<=4;row++){
    let x=0,y=.183+.0025*T.MathUtils.lerp(count-i,i+1,turn)
    for(let j=0;j<=strips;j++){
     if(j){
      const u=(j-.5)/strips
      const a=Math.PI*turn+bend*((.5-u)*1.18+(row/4-.5)*.24*u)
      x+=Math.cos(a)*.756/strips
      y+=Math.sin(a)*.756/strips
     }
     p.setXYZ(row*(strips+1)+j,x,y,(row/4-.5)*1.09)
    }
   }
   p.needsUpdate=true
   geometry.computeVertexNormals()
   geometry.computeBoundingSphere()
  })
 }
 update(0,true,false)
 return {move,settle,update,get page(){return selected}}
}
