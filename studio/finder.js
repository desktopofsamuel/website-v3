import * as T from 'three'

// Swap only once the new texture is decoded, including rapid theme changes.
export function createFinderDisplay(loader,display,work,onAsset){
 const projects=work.map(({name,slug})=>({name,slug}))
 const maps=new Map()
 let selected
 function setDisplay(index,night){
  const {slug,textures}=work[index]
  const theme=night?'dark':'light'
  const url=textures?.[theme] || '/studio/finder-'+slug+(night?'-dark':'')+'.webp'
  selected=url
  function show(map){
   if(selected!==url)return
   display.material.map=map
   display.material.color.set(0xffffff)
   display.material.needsUpdate=true
   onAsset?.()
  }
  if(maps.has(url)){
   const map=maps.get(url)
   if(map.image && display.material.map!==map)show(map)
   return
  }
  const map=loader.load(url,show,undefined,()=>maps.delete(url))
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  maps.set(url,map)
 }
 return {projects,setDisplay,maps}
}
