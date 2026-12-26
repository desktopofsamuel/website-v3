import * as T from 'three'

// Millimetres, with the fingertips pointing toward negative Z.
export function makeMouse(parent){
  const mouse=new T.Group()
  mouse.position.set(.947,.003,1.096)
  mouse.rotation.y=.15
  mouse.scale.setScalar(.004)
  parent.add(mouse)
  const plastic=(color,metalness=0)=>new T.MeshStandardMaterial({
    color,metalness,roughness:.55,flatShading:true,side:T.DoubleSide
  })
  const shell=plastic(0xe7ecf4),key=plastic(0xf8faff),foot=plastic(0x89909c)
  shell.emissive.setHex(0x101620)
  key.emissive.setHex(0x101620)
  const inset=plastic(0x414750),silver=plastic(0xbec6ce,.32),edge=plastic(0x868f9b,.28)
  function part(p,geo,mat,x=0,y=0,z=0){
    const m=new T.Mesh(geo,mat)
    m.position.set(x,y,z)
    m.castShadow=m.receiveShadow=true
    p.add(m)
    return m
  }
  function strip(rows,mat){
    const positions=rows.flat(2),indices=[],n=rows[0].length
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){
      const a=i*n+j
      indices.push(a,a+n,a+1,a+1,a+n,a+n+1)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    part(mouse,geo,mat)
  }
  // Longitudinal stations: depth, left shoulder, right wall, crown, thumb ledge.
  const profile=[
    [-60,-15,1,14,-15],[-58,-22,13,17,-22],[-53,-25,21,19,-25],
    [-46,-26,25,21,-26],[-30,-26,26,26,-26],[-16,-26,27,31,-29],
    [-9,-26,27,33,-37],[0,-26,28,36,-45],[14,-25,29,40,-48],
    [24,-22,29,41,-49],[32,-18,28,40,-48],[42,-14,26,36,-38],
    [51,-11,21,29,-24],[57,-8,14,20,-14],[60,-4,5,10,-5]
  ]
  const rings=profile.map(([z,l,r,h,t])=>{
    const w=r-l
    return [[l,h*.91,z],[l+w*.25,h,z],[l+w*.53,h*.99,z],[r-3,h*.81,z],
      [r,h*.65,z],[r+1,6,z],[r-2,1,z],[t+3,1,z],[t,5,z],
      [t+(l-t)*.28,8,z],[l+1,h*.42,z],[l,h*.91,z]]
  })
  strip(rings.map(r=>r.slice(0,6)),shell)
  strip(rings.map(r=>r.slice(5,9)),foot)
  strip(rings.map(r=>r.slice(8)),shell)
  for(const row of [rings[0],rings.at(-1)])strip([row,row.map(([x,y,z])=>[0,7,z])],shell)

  // Separate primary buttons follow the sloped palm shell.
  for(const s of [-1,1]){
    const rows=profile.slice(1,7).map(([z,l,r,h],i)=>{
      const outer=s<0?l:r-3,inner=s*(i<3?.45:7)
      return [[inner,h+.8,z],[outer*.66,h+(s<0?.8:-1.5),z],
        [outer,h*(s<0?.91:.81)+.8,z+(i===5?5:0)]]
    })
    if(s<0)rows.forEach(row=>row.reverse())
    const border=rows.map(row=>row.map(([x,y,z])=>[x,y-.4,z]))
    strip(border,inset)
    strip(rows.map((row,i)=>row.map(([x,y,z],j)=>[x+(j===0?.55:j===2?-.55:0),y,z+(i===5?-.8:0)])),key)
  }
  const box=(p,mat,x,y,z,w,h,d)=>part(p,new T.BoxGeometry(w,h,d),mat,x,y,z)
  const controls=new T.Group()
  mouse.add(controls)
  controls.position.set(0,26.4,-33)
  controls.rotation.x=-.31
  box(controls,inset,0,0,0,9,2,20)
  box(controls,edge,0,.3,24,6.4,2,9.5)
  box(controls,key,0,1.15,24,5.2,2,8)
  function wheel(p,x,y,z,length,radius,side){
    const hub=new T.Group()
    hub.position.set(x,y,z)
    if(side)hub.rotation.x=Math.PI/2
    else hub.rotation.z=Math.PI/2
    p.add(hub)
    part(hub,new T.CylinderGeometry(radius,radius,length,16),silver)
    part(hub,new T.CylinderGeometry(radius+.08,radius+.08,length*.19,16),edge)
    for(let j=0;j<24;j++){
      const angle=j*Math.PI/12
      box(hub,edge,Math.sin(angle)*radius,0,Math.cos(angle)*radius,.34,length,.25).rotation.y=angle
    }
  }
  wheel(controls,0,-3.3,0,7.1,8.9,false)
  box(mouse,inset,-26,26,1,1.6,10,19)
  wheel(mouse,-25,26,1,16,4.8,true)
  for(const z of [-4,5]){
    box(mouse,edge,-25.9,18,z,2,4,8)
    box(mouse,key,-26.7,18,z,1.8,3.1,7.2)
  }
  box(mouse,plastic(0x4691b7),-25.9,26,14,1.3,1.4,4)
  return mouse
}
