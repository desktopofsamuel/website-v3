import * as T from 'three'

export function makeBookshelf(room,books,loader,{obj,group,wood,V,cube,blue,red,green,dark,white},{slideGeometry,slideMaterial,bookTuning},onAsset){
  obj(room,wood,-1.68,3.27,-2.93,3.15,.13,.54)
  const shelfCenter=V(-1.68,3.71,-2.68)
  const bookPitch=.135
  const shelfSpan=Math.max(1.65,.68+2*(books.length-1)*bookPitch)
  const jackets=[]
  const jacketGeometry=slideGeometry(bookTuning.settings)
  const volumes=books.map(({url,ratio},i)=>{
   const width=.74*ratio,spine=(i-(books.length-1)/2)*bookPitch
   const volume=group(shelfCenter.x+spine,3.71,-2.92,-Math.PI/2,room)
   const map=loader.load(url,()=>onAsset?.())
   map.colorSpace=T.SRGBColorSpace
   map.anisotropy=4
   const cloth=new T.MeshStandardMaterial({color:[blue,red,green,dark][i%4]})
   const paper=new T.MeshStandardMaterial({color:white})
   function part(material,x,y,z,w,h,d){
    const mesh=new T.Mesh(cube,material)
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    mesh.castShadow=mesh.receiveShadow=true
    volume.add(mesh)
   }
   part(paper,0,0,0,width-.02,.72,.094)
   for(const side of [-1,1])part(cloth,0,0,side*.052,width,.74,.01)
   part(cloth,width/2-.008,0,0,.016,.74,.114)
   for(const y of [-.28,.22,.25])part(paper,width/2,y,0,.003,.009,.09)
   const jacket=new T.Mesh(jacketGeometry,slideMaterial(map,bookTuning))
   jacket.rotation.z=Math.PI/2
   jacket.scale.set(.74/.42,width/.28,1)
   jackets.push(jacket)
   jacket.position.z=.058
   volume.add(jacket)
   return {volume,jacket,width,turn:0,velocity:0}
  })
  let activeBook=0
  function updateShelf(open,dt,reduced){
   // Critically damped rotation preserves velocity when scrubbing reverses.
   const rate=17,decay=Math.exp(-rate*dt)
   let rowWidth=0,anchor=0,opened=0
   volumes.forEach((book,i)=>{
    const goal=open && i===activeBook?1:0
    const delta=book.turn-goal
    const drift=(book.velocity+rate*delta)*dt
    book.turn=goal+(delta+drift)*decay
    book.velocity=(book.velocity-rate*drift)*decay
    if(reduced || (Math.abs(book.turn-goal)<.0001 && Math.abs(book.velocity)<.001)){
     book.turn=goal
     book.velocity=0
    }
    book.volume.rotation.y=(book.turn-1)*Math.PI/2
    book.jacket.visible=goal===1
    // Pack the spines in feed order and center the row on the turning book.
    const angle=book.volume.rotation.y
    const width=book.width*Math.cos(angle)-.114*Math.sin(angle)
    book.volume.position.x=rowWidth+width/2
    rowWidth+=width+bookPitch-.114
    anchor+=book.turn*book.volume.position.x
    opened+=book.turn
   })
   const middle=(rowWidth-bookPitch+.114)/2
   const origin=anchor+(1-opened)*middle
   for(const {volume} of volumes)volume.position.x+=shelfCenter.x-origin
  }
  return {shelfCenter,shelfSpan,jackets,updateShelf,select(index){activeBook=index},get activeBook(){return activeBook}}
}
