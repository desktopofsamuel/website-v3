// Original 1248 × 832 turnaround. Coordinates are in sheet pixels, top left origin.
import * as T from 'three'
import sheet from './tram-120.webp'

const map = new T.Texture()
export async function loadArtwork() {
  if (map.image) return
  map.image = await new T.ImageLoader().loadAsync(sheet.src ?? sheet)
  map.needsUpdate = true
}
map.colorSpace = T.SRGBColorSpace
map.anisotropy = 4
const finish = new T.MeshStandardMaterial({
  map, roughness: .78, emissiveMap: map, emissive: 0xffffff,
  emissiveIntensity: .68, color: 0x92979b, side: T.DoubleSide
})

// A warm sky reflection leaves the interior visible through both decks.
const glass = new T.MeshBasicMaterial({
  color: 0xd8e3dd, transparent: true, opacity: .24, depthWrite: false
})
export function glaze(parent,width,top,bottom,depth){
  const pane=new T.Mesh(new T.PlaneGeometry(width,bottom-top),glass)
  pane.position.set(0,668-(top+bottom)/2,depth)
  parent.add(pane)
}

// A shared atlas keeps the printed panels, fine lettering and painted frames
// registered across both models. Geometry specifies only the exposed regions.
export const artwork = {
  side: [350, 900],
  front: [86, 258],
  rear: [989, 1161],
  route: [130, 215]
}

export function skin(parent, face, width) {
  const [left,right] = artwork[face]
  const positions=[], uv=[]
  const curved = face==='front'||face==='rear'
  function vertex(x,y) {
    const u=x/width+.5
    const depth=curved ? 13*(1-Math.pow(2*u-1,2)) : 0
    positions.push(x,668-y,depth)
    uv.push((left+u*(right-left))/1248,1-y/832)
  }
  function panel(a,b,top,bottom) {
    if(b<=a||bottom<=top)return
    const slices=curved?Math.ceil((b-a)/17):1
    for(let i=0;i<slices;i++){
      const x=a+(b-a)*i/slices, z=a+(b-a)*(i+1)/slices
      vertex(x,bottom);vertex(z,bottom);vertex(z,top)
      vertex(x,bottom);vertex(z,top);vertex(x,top)
    }
  }
  function finishSkin() {
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.computeVertexNormals()
    const mesh=new T.Mesh(geometry,finish)
    mesh.castShadow=mesh.receiveShadow=true
    parent.add(mesh)
  }
  return {panel,finishSkin}
}
