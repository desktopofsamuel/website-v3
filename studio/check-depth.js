import * as T from 'three'
import {buildStudio} from './model.js'
import {createCamera} from './camera.js'
import {createTargets} from './targets.js'
import assets from './manifest.json'

// Use the actual geometry and target registry without needing a GPU or live feeds.
export async function run(){
  const scene=new T.Scene()
  const renderer={capabilities:{getMaxAnisotropy:()=>1}}
  const {anchors,poster,shelf,lightbox}=await buildStudio(scene,renderer,document.body,{...assets,posts:[]})
  const {points,targets,shelfIndex}=createTargets(anchors,poster,shelf.shelfCenter)
  const cam=new T.OrthographicCamera(-1,1,1,-1,.1,90)
  const camera=createCamera(cam,points,targets,shelf.shelfSpan,scene)
  const center=new T.Vector3(0,1.6,0)
  const corner=new T.Vector3()
  let checks=0

  function verify(mode,index,k,yaw,pitch,corners){
    camera.update(k,mode,index,center,0,yaw,pitch,1)
    cam.updateMatrixWorld()
    for(const point of corners){
      const depth=-corner.copy(point).applyMatrix4(cam.matrixWorldInverse).z
      if(!(cam.near<depth && depth<cam.far)){
        throw new Error(JSON.stringify({mode,target:targets[index],yaw,pitch,depth,near:cam.near,far:cam.far}))
      }
    }
    checks++
  }

  for(const [width,height] of [[390,844],[1440,900],[1920,800]]){
    Object.assign(cam,{width,height,aspect:width/height})
    for(const mode of [0,1]){
      for(const [index,key] of targets.entries()){
        if(!key)continue
        shelf.updateShelf(index===shelfIndex,1,true)
        lightbox.update(key==='photography'?0:-1,0,1,true)
        const {min,max}=new T.Box3().setFromObject(scene)
        const corners=[]
        for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
          corners.push(new T.Vector3(x,y,z))
        }
        verify(mode,-1,1,0,0,corners)
        for(let i=0;i<12;i++)verify(mode,index,.18,0,0,corners)
        for(const pitch of [-.45,0,.45]){
          for(let step=-12;step<=12;step++)verify(mode,index,1,step*Math.PI/12,pitch,corners)
        }
        for(let i=0;i<12;i++)verify(mode,-1,.18,0,0,corners)
      }
    }
  }
  return {targets:targets.filter(Boolean),checks}
}
