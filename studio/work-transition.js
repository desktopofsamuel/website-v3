import {Vector3} from 'three'

// Match the entire screen to the fixed camera used by render-work-desk.cjs.
// Keep the studio, casing and Finder together in the outgoing snapshot.
export function prepareWorkTransition(display,camera,host){
 if(!document.startViewTransition)return
 const {width}=display.geometry.parameters
 const bounds=host.getBoundingClientRect()
 const center=display.getWorldPosition(new Vector3()).project(camera)
 const edge=display.localToWorld(new Vector3(width/2,0,0)).project(camera)
 const x=bounds.left+(1+center.x)*bounds.width/2
 const y=bounds.top+(1-center.y)*bounds.height/2
 const screenWidth=Math.abs(edge.x-center.x)*bounds.width
 if(screenWidth<30)return
 const targetWidth=Math.min(innerWidth*.87,innerHeight*.74,1180)
 const style=document.documentElement.style
 style.setProperty('--display-center',`${x}px ${y}px`)
 style.setProperty('--display-zoom',`translate(${innerWidth/2-x}px,${innerHeight*(innerWidth<720?.436:.38)-y}px) scale(${targetWidth/screenWidth})`)
 document.documentElement.dataset.vt='imac'
}

// The camera is orthographic, so a 2D affine transform is enough to pin
// all four HTML corners to the display, including during an orbit.
const origin=new Vector3(),right=new Vector3(),down=new Vector3()
export function projectFinder(panel,display,cam,width,height){
 const {width:displayWidth,height:displayHeight}=display.geometry.parameters
 const w=width || panel.offsetWidth,h=height || panel.offsetHeight
 if(!w || !h)return
 const project=(p,x,y)=>p.set(x*displayWidth,y*displayHeight,0).applyMatrix4(display.matrixWorld).project(cam)
 project(origin,-.5,.5)
 project(right,.5,.5).sub(origin)
 project(down,-.5,-.5).sub(origin)
 const x=cam.width/2,y=cam.height/2
 panel.style.transform=`matrix(${right.x*x/w},${-right.y*y/w},${down.x*x/h},${-down.y*y/h},${(origin.x+1)*x},${(1-origin.y)*y})`
}
