import * as T from 'three'

// Horizontal span, minimum vertical span, azimuth and polar angle.
const shots={
  work:        [3.14,3.08,0,Math.PI/2-.165],
  writing:     [2.15,1.68,.06,.42],
  photography: [2.18,1.56,.09,.32],
  music:       [2.41,1.65,.48,.84],
  travel:      [2.15,2.25,-.18,1.06],
  about:       [1.5,1.72,-.095,.25],
  coffee:      [.98,.96,.07,.69],
  mouse:       [.78,.69,-.46,.65],
  poster:      [2.05,2.9,0,1.42],
}
const fallback=[3.15,2.38,.32,.72]

export function createCamera(cam,points,targets,shelfSpan,scene){
  // Zoom comes from the orthographic span. Keep the entire model between
  // the clipping planes even as the camera pivots or interpolates targets.
  const bounds=new T.Box3().setFromObject(scene).getBoundingSphere(new T.Sphere())
  const margin=1 // Allow for moving props beyond their initial bounds.
  const target=new T.Vector3(0,1.6,0),aim=target.clone()
  // Look over the monitor without cutting it away.
  const shelf=[shelfSpan,1.25,0,1.28]
  let angle=0,tilt=.001,span=7.65,shift=0
  let topInset=0,bottomInset=0
  function resize(header,dock){
    topInset=Math.max(0,header.getBoundingClientRect().bottom)
    bottomInset=dock.offsetHeight?Math.max(0,cam.height-dock.getBoundingClientRect().top):8
  }
  const clearFrame=()=>Math.max(.45,1-(topInset+bottomInset)/cam.height)
  // Keep the tabletop close on portrait screens. Drag to reach either side.
  const tableSpan=zoom=>Math.max(3.25,Math.min(7.1,6*cam.aspect),4.12*cam.aspect/clearFrame())/zoom

  function update(k,mode,chosen,center,roomPan,yaw,pitch,zoom){
    const key=targets[chosen],focus=chosen>=0,inspect=mode===2
    const wall=key==='poster'||key==='bookshelf'
    const [width,height,azimuth,polar]=key==='bookshelf'?shelf:shots[key]||fallback
    if(inspect)aim.set(-7.16,1.24,-7.5)
    else if(focus)aim.copy(points[chosen])
    else if(mode===1)aim.set(-.62,2.4,0)
    else aim.copy(center)
    if(mode===1 && !focus && cam.aspect<1){
      aim.x+=roomPan*Math.cos(angle)
      aim.z-=roomPan*Math.sin(angle)
    }
    target.lerp(aim,k)

    let desired
    if(inspect)desired=Math.max(5.62,4.85*cam.aspect)
    else if(focus)desired=Math.max(width,height*cam.aspect)
    else if(mode===1)desired=Math.min(11.8,Math.max(4.6,7.25*cam.aspect))
    else desired=tableSpan(zoom)
    if((focus||inspect) && cam.aspect>1)desired/=clearFrame()
    const offset=focus||inspect||mode===0?(topInset-bottomInset)/cam.height:0
    shift+=(offset-shift)*k
    span+=(desired-span)*k
    const heading=wall?0:inspect?1.12:focus?azimuth:mode?.83:0
    const elevation=inspect?1.45:focus?polar:mode?1.2:.001
    angle+=(T.MathUtils.clamp(heading+yaw,focus||inspect?-6.4:-.12,focus||inspect?6.4:1.32)-angle)*k
    tilt+=(T.MathUtils.clamp(elevation+pitch,.001,wall?Math.PI/2+.45:inspect||key==='work'?1.57:1.36)-tilt)*k
    const extent=bounds.radius+target.distanceTo(bounds.center)+margin
    const distance=extent+cam.near
    cam.far=distance+extent
    cam.position.setFromSphericalCoords(distance,tilt,angle).add(target)
    cam.lookAt(target)
    cam.right=span/2
    cam.left=-cam.right
    cam.top=span/2/cam.aspect*(1+shift)
    cam.bottom=span/2/cam.aspect*(shift-1)
    cam.updateProjectionMatrix()
  }

  return {resize,update,tableSpan,get span(){return span},get angle(){return angle},get tilt(){return tilt}}
}
