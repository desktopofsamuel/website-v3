import * as T from 'three'

// One half of the milk pour, traced in the reference's front-view coordinates.
// Mirror it at the stem and undo the foreshortening before triangulating.
const half = [
  [0,313],[3,305],[7,300],[17,305],[15,312],[5,321],[1,328],
  [1,336],[5,327],[14,323],[25,317],[26,325],[21,330],[5,339],
  [1,346],[1,354],[6,345],[15,340],[38,334],[32,346],[9,354],
  [2,360],[1,367],[7,361],[37,353],[52,341],[53,353],[40,364],
  [12,369],[4,373],[1,378],[1,382],[7,376],[42,369],[65,354],
  [62,339],[51,328],[66,335],[74,350],[66,365],[46,377],[14,383],
  [6,386],[0,393]
]

export function rosetta() {
  const outline = [...half,...half.slice(1,-1).reverse().map(([x,y])=>[-x,y])]
  const path = new T.Shape(outline.map(([x,y])=>new T.Vector2(x/105,(346-y)/56)))
  const geometry = new T.ShapeGeometry(path)
  const milk = new T.Mesh(geometry,new T.MeshBasicMaterial({color:0xffefd3}))
  milk.position.z=.00025
  return milk
}

export function crema(radius) {
  // Concentric bands follow the twelve facets of the ceramic rim.
  const geometry=new T.RingGeometry(0,radius,12,12)
  const colors=[]
  const palette=[0xad7446,0xa96f43,0x935e39,0x75472e,0x593620]
  const p=geometry.attributes.position
  for(let i=0;i<p.count;i++){
    const ring=Math.floor(i/13)
    const color=new T.Color(palette[Math.max(0,ring-8)])
    color.multiplyScalar(1-.14*p.getY(i)/radius+.045*p.getX(i)/radius)
    colors.push(color.r,color.g,color.b)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return geometry
}
