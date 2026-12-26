import * as T from 'three'

export function makeIMac(root) {
  const aluminium = new T.MeshStandardMaterial({
    color:0xe4ebea, flatShading:true, metalness:.18, roughness:.54
  })
  const rim = new T.MeshStandardMaterial({color:0x96a6af,flatShading:true})
  const graphite = new T.MeshStandardMaterial({color:0x25333c})
  const ivory = new T.MeshStandardMaterial({color:0xf6f6eb})
  function put(parent,geometry,material,x,y,z){
    const mesh=new T.Mesh(geometry,material)
    mesh.position.set(x,y,z)
    mesh.castShadow=mesh.receiveShadow=true
    parent.add(mesh)
    return mesh
  }
  function slab(parent,w,h,d,corner,material,x,y,z){
    const a=w/2,b=h/2,c=corner
    const shape=new T.Shape([
      [-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]
    ].map(([u,v])=>new T.Vector2(u,v)))
    const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false})
    geo.translate(0,0,-d/2)
    return put(parent,geo,material,x,y,z)
  }
  const body=new T.Group()
  body.position.y=1.36
  body.rotation.x=-.165
  root.add(body)
  slab(body,2.32,1.775,.096,.058,aluminium,0,0,0)
  slab(body,2.267,1.448,.009,.029,graphite,0,.134,.049)
  // The display can receive a texture independently of the casing and bezel.
  const display=put(body,new T.PlaneGeometry(2.08,1.272),
    new T.MeshBasicMaterial({color:0x18242d}),0,.136,.055)
  display.name='iMac display'
  display.castShadow=display.receiveShadow=false
  for(const [radius,z,material] of [[.069,.051,rim],[.058,.053,aluminium]]){
    put(body,new T.CircleGeometry(radius,16),material,0,-.734,z)
  }
  // Tapered back shell, hinge and folded aluminium foot.
  const shell=new T.CylinderGeometry(.48,1,.135,4,1,false,Math.PI/4)
  shell.rotateX(-Math.PI/2)
  shell.scale(1.53,1.14,1)
  put(body,shell,aluminium,0,0,-.115)
  put(body,new T.CylinderGeometry(.143,.143,.022,16),rim,0,.224,-.187).rotation.x=Math.PI/2
  for(let i=0;i<5;i++)put(body,new T.BoxGeometry(.035,.062,.018),graphite,.667+i*.056,-.72,-.077)
  // Continuous folded stand. Each cross-section runs from left to right
  // across the upright, around the heel and out to the lip of the foot.
  const sections=[
    // half width, outer y/z, inner y/z
    [.229,1.16,-.225,1.16,-.143],
    [.275,.51,-.325,.51,-.242],
    [.302,.166,-.385,.177,-.299],
    [.328,.049,-.349,.115,-.265],
    [.347,.006,-.273,.071,-.227],
    [.408,.006,.372,.058,.372],
    [.356,.009,.429,.054,.429]
  ]
  const vertices=[],indices=[]
  sections.forEach(([w,y,z,iy,iz],i)=>{
    vertices.push(-w,y,z,w,y,z,w,iy,iz,-w,iy,iz)
    if(!i)return
    for(let j=0;j<4;j++){
      const a=(i-1)*4+j,b=(i-1)*4+(j+1)%4
      indices.push(a,b,b+4,a,b+4,a+4)
    }
  })
  const last=vertices.length/3-4
  indices.push(0,3,2,0,2,1,last,last+1,last+2,last,last+2,last+3)
  const support=new T.BufferGeometry()
  support.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  support.setIndex(indices)
  support.computeVertexNormals()
  const brushed=new T.MeshStandardMaterial({color:0xb5c6cc,flatShading:true,side:T.DoubleSide,metalness:.2,roughness:.52})
  put(root,support,brushed,0,0,0)
  put(root,new T.CylinderGeometry(.074,.074,.49,12),rim,0,1.126,-.148).rotation.z=Math.PI/2
  put(root,new T.CylinderGeometry(.077,.077,.045,12),graphite,0,.55,-.322).rotation.x=Math.PI/2
  const cable=new T.CatmullRomCurve3([[0,.54,-.335],[0,.16,-.476],[.15,.019,-.54],[.8,.015,-.57],[1.13,-.1,-.75],[1.15,-1.57,-.82]].map(v=>new T.Vector3(...v)))
  put(root,new T.TubeGeometry(cable,18,.014,6),ivory,0,0,0)

  const keyboard=new T.Group()
  keyboard.position.set(-.173,.033,1.09)
  root.add(keyboard)
  slab(keyboard,1.59,.546,.046,.034,rim,0,0,0).rotation.x=-Math.PI/2
  const rows=[
    Array(14).fill(1),[...Array(12).fill(1),2],
    [1.5,...Array(11).fill(1),1.5],[2,...Array(10).fill(1),2],
    [1,1,1.25,5.5,1.25,1,1,1,1]
  ]
  const keys=new T.InstancedMesh(new T.BoxGeometry(),ivory,rows.flat().length)
  let index=0
  rows.forEach((row,j)=>{
    let x=-.756
    for(const units of row){
      const w=units*.108
      keys.setMatrixAt(index++,new T.Matrix4().makeScale(w-.013,.027,.082).setPosition(x+w/2,.033,(j-2)*.099))
      x+=w
    }
  })
  keys.castShadow=keys.receiveShadow=true
  keyboard.add(keys)
  return display
}
