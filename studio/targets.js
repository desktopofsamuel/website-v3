import * as T from 'three'

// Slot order stays stable when an optional model is absent. Labeled
// entries also supply keyboard labels and actions for the focused object.
const objects=[
  {key:'work',        offset:1.01, size:[2.32,2.16,.59], label:'Work', path:'work'},
  {key:'writing',     offset:.16,  size:[1.67,.29,1.2], label:'Writing', path:'blog'},
  {key:'photography', offset:.32,  size:[1.85,.36,1.3], label:'Photography', path:'photo'},
  {key:'experiments', offset:.18,  size:[2.12,.32,1.46], label:'Experiments'},
  {key:'music',       offset:.51,  size:[1.85,1.11,.74], label:'Music'},
  {key:'travel',      offset:.835, size:[1.36,1.69,1.33], label:'Photo', path:'photo'},
  {key:'lamp',        offset:1.1,  size:[1.05,2.05,.95], x:-.62, local:true},
  {key:'cat',         offset:.3,   size:[1.2,.7,1.24], local:true},
  {key:'coffee',      offset:.32,  size:[.75,.5,.72]},
  {key:'mouse',       offset:20,   size:[.375,.18,.49]},
  {key:'about',       offset:.035, size:[1.08,.08,1.39], label:'About', path:'about'},
]

export function createTargets(anchors,poster,shelfCenter){
  const targets=objects.map(({key,local})=>anchors[key] && !local ? key : null)
  targets.push('poster','bookshelf')
  const points=objects.map(({key,x=0,offset})=>
    anchors[key]?.localToWorld(new T.Vector3(x,offset,0)))
  const posterIndex=points.push(poster.getWorldPosition(new T.Vector3()))-1
  const shelfIndex=points.push(shelfCenter)-1
  const hits=objects.map(({key,size},i)=>{
    if(!anchors[key])return null
    const mesh=new T.Mesh(new T.BoxGeometry(...size))
    mesh.position.copy(points[i])
    mesh.rotation.y=anchors[key].rotation.y
    mesh.updateMatrixWorld()
    return mesh
  })
  // A flat hit area keeps horizontal browsing independent of the faceted photo UVs.
  const printArea=new T.Mesh(new T.PlaneGeometry(1.72,2.44))
  printArea.position.copy(points[posterIndex])
  printArea.updateMatrixWorld()
  hits.push(printArea)
  const shelfArea=new T.Mesh(new T.BoxGeometry(3.15,.95,.56))
  shelfArea.position.set(-1.68,3.675,-2.93)
  shelfArea.updateMatrixWorld()
  hits.push(shelfArea)
  // The keyboard leads to the same close-up as the display.
  const accessories=new T.Mesh(new T.BoxGeometry(1.59,.12,.57))
  accessories.position.copy(anchors.work.localToWorld(new T.Vector3(-.173,.056,1.09)))
  accessories.updateMatrixWorld()
  hits.push(accessories)
  const pickable=hits.filter(Boolean)
  return {objects,targets,points,posterIndex,shelfIndex,hits,pickable,printArea,accessories}
}
