import * as T from 'three'

export function makeLightbox(g,covers,loader,r,{obj,group,rand,label,ink,red},{slideGeometry,slideMaterial,slideTuning},onAsset){
  obj(g,ink,0,.13,0,1.82,.26,1.27)
  obj(g,0xfff5cd,0,.27,0,1.68,.04,1.12)
  const facets=slideGeometry(slideTuning.settings)
  const photos=[]
  const slides=covers.map(({url},i)=>{
   const holder=group((i%3-1)*.535,.323,i<3?-.26:.26,rand()*.09-.045,g)
   obj(holder,0xfaf2df,0,.012,0,.485,.024,.395)
   obj(holder,ink,0,.025,0,.431,.003,.29)
   const map=loader.load(url,()=>onAsset?.())
   map.colorSpace=T.SRGBColorSpace
   map.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
   const photo=new T.Mesh(facets,slideMaterial(map))
   photo.position.y=.028;photo.rotation.x=-Math.PI/2
   photos.push(photo)
   holder.add(photo)
   label(holder,'0'+(i+1),-.182,.026,.172,.046,.042)
   return holder
  })
  obj(g,red,.77,.12,.645,.1,.06,.02)
  function update(raised,t,k,reduced){
   slides.forEach((holder,i)=>{
    const bob=reduced?0:.012*Math.sin(t*1.6+i*1.7)
    holder.position.y+=(.333+bob+(raised===i?.109:0)-holder.position.y)*k
    const size=raised===i?1.12:1
    holder.scale.setScalar(holder.scale.x+(size-holder.scale.x)*k)
   })
   }
  return {slides,photos,update}
}
