import * as T from 'three'

export function createPrimitives(scene){
  const V=(...a)=>new T.Vector3(...a)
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
  // Batch fixed pieces per moving assembly.
  function batch(root,castShadow=true){
   root.updateWorldMatrix(true,true)
   let inverse=root.matrixWorld.clone().invert(),sets=new Map()
   root.traverse(m=>{if(m.userData.tint!==undefined){if(!sets.has(m.geometry))sets.set(m.geometry,[]);sets.get(m.geometry).push(m)}})
   for(const [geo,list] of sets){
   let mesh=new T.InstancedMesh(geo,mat,list.length)
   list.forEach((o,i)=>{mesh.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));mesh.setColorAt(i,new T.Color(o.userData.tint));o.removeFromParent()})
   mesh.receiveShadow=true;mesh.castShadow=castShadow;root.add(mesh)
   }}
  return {V,rand,ink,wood,oak,dark,white,red,green,blue,gold,cube,ball,round,tip,group,obj,label,batch}
}
