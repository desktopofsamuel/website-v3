// See README.md for the scene module map.
import * as T from 'three'
import {prepareWorkTransition,projectFinder} from './work-transition.js'
import {watchNowPlaying} from '../lib/now-playing'
import {buildStudio} from './model.js'
import {createTargets} from './targets.js'
import {createCamera} from './camera.js'

export async function mountStudio(root,{slides: covers,films,books,work,posts},navigate,onView,initial={}){
  const events=new AbortController()
  let animation
  const $=s=>root.querySelector(s),host=$('section'),r=new T.WebGLRenderer({antialias:true,alpha:false})
  // Give input and the loading animation a turn between expensive setup stages.
  async function pause(){
   if(globalThis.scheduler?.yield)await globalThis.scheduler.yield()
   else await new Promise(resolve=>setTimeout(resolve,0))
   if(initial.signal?.aborted){
    r.dispose()
    initial.signal.throwIfAborted()
   }
  }
  await pause()
  const compact=matchMedia('(max-width: 767px)').matches
  function applyPixelRatio(){
   r.setPixelRatio(Math.min(devicePixelRatio,compact?1.5:2))
  }
  applyPixelRatio()
  const reducedQuery=matchMedia('(prefers-reduced-motion: reduce)')
  let reduced=reducedQuery.matches
  let previewWidth=0,previewHeight=0,frameQueued=false,hostVisible=true
  let requestFrame=()=>{}
  r.shadowMap.enabled=true
  r.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,90)
  scene.background=new T.Color(0xf6f1e6)

  const {anchors,book,notebook,display,finder,lightbox,poster,posterMaps,shelf,
         lighting,tram,souvenir,earth,cat,updateSteam,updateStereo,tune,slideTuning,posterTuning,bookTuning}=
    await buildStudio(scene,r,root,{slides:covers,films,books,work,posts},pause,()=>requestFrame())
  await pause()
  host.append(r.domElement)
  if(compact)lighting.sun.shadow.mapSize.set(1024,1024)
  const {objects,targets,points,posterIndex,shelfIndex,hits,pickable,printArea,accessories}=
    createTargets(anchors,poster,shelf.shelfCenter)
  const camera=createCamera(cam,points,targets,shelf.shelfSpan,scene)
  const {slides}=lightbox
  let raised=-1
  const tuning=$('#tuning'),framing=$('#framing')
  const preview=root.parentElement.querySelector('[data-finder-preview]')
  const {projects,setDisplay}=finder
  let project=Math.max(0,projects.findIndex(item=>item.slug===initial.project))
  function showProject(index){
   project=index%projects.length
   setDisplay(project,night)
   initial.onProject?.(project)
   info.textContent=projects[project].name+' · '+(project+1)+' / '+projects.length+' · Tap screen for next project'
  }
  function showBook(index){
   shelf.select(index)
   const {name}=books[index]
   info.textContent=name+' · '+(index+1)+' / '+books.length+' · Move across to browse'
  }
  const readPost=$('#read-post')
  function showPost(index){
   const post=posts[index]
   readPost.hidden=!post
   if(!post)return
   readPost.dataset.index=String(index)
   readPost.textContent='Read post ↗'
   readPost.setAttribute('aria-label','Read '+post.title)
   readPost.onclick=()=>navigate('/'+post.slug)
   info.textContent=(index+1)+' / '+posts.length+' · Move across to flip pages'
  }
  const ray=new T.Raycaster(),cursor=new T.Vector2()
  let mode=1,chosen=-1,yaw=0,pitch=0,drag,night=false,playing=false,sound,timer
  function setNight(value){
   night=value
   setDisplay(project,night)
   root.classList.toggle('night',night)
   root.style.colorScheme=night?'dark':'light'
   requestFrame()
  }
  if(!initial.onThemeChange)setNight(false)
  else{
   const syncTheme=()=>setNight(document.documentElement.classList.contains('dark'))
   syncTheme()
   const themeObserver=new MutationObserver(syncTheme)
   themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class']})
   events.signal.addEventListener('abort',()=>themeObserver.disconnect(),{once:true})
  }
  const info=$('#info'),action=$('#action')
  const header=root.parentElement.querySelector('.site-nav') || $('header'),dock=$('.studio-dock')
  function resize(){
   const w=host.clientWidth,h=host.clientHeight
   if(!w || !h)return
   if(w!==cam.width || h!==cam.height){
    r.setSize(w,h,false)
    cam.width=w;cam.height=h;cam.aspect=w/h
   }
   camera.resize(header,dock)
   previewWidth=0;previewHeight=0
   r.render(scene,cam)
   requestFrame()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(host);observer.observe(header);observer.observe(dock);resize()
  function watchPixelRatio(){
   const query=matchMedia(`(resolution: ${devicePixelRatio}dppx)`)
   query.addEventListener('change',()=>{
    applyPixelRatio()
    cam.width=0
    resize()
    watchPixelRatio()
   },{once:true,signal:events.signal})
  }
  watchPixelRatio()
  // Table framing captured from the Move and Tilt controls.
  const tableCenter=new T.Vector3(0.0583894,1.6,-0.9197564)
  const tableYaw=-.12,tablePitch=.825188 // camera adds .001 for overhead
  const center=tableCenter.clone(), pointers=new Map()
  let zoom=1, moving=true, pinch
  const onTable=()=>mode===0 && chosen===-1
  function setZoom(value){
   zoom=T.MathUtils.clamp(Math.round(value*100),75,250)/100
   if(!framing)return
   $('#scale').value=Math.round(zoom*100)
   $('#percent').value=$('#scale').value+'%'
  }
  function tool(move){
   moving=move
   if(!framing)return
   $('#move').ariaPressed=move
   $('#tilt').ariaPressed=!move
   info.textContent=move?'Drag to move. Scroll or pinch to zoom.':'Drag to tilt. Top restores the overhead angle.'
  }
  if(framing){
   $('#move').onclick=()=>tool(true)
   $('#tilt').onclick=()=>tool(false)
   $('#overhead').onclick=()=>{yaw=pitch=0;tool(true)}
   $('#fit').onclick=()=>{center.copy(tableCenter);setZoom(1);yaw=tableYaw;pitch=tablePitch;tool(true)}
   $('#scale').oninput=e=>setZoom(e.target.valueAsNumber/100)
  }
  host.addEventListener('wheel',e=>{
   if(!onTable())return
   e.preventDefault()
   setZoom(zoom*Math.exp(-e.deltaY*(e.deltaMode?.035:.002)))
  },{passive:false,signal:events.signal})
  let previousView=1
  function showFilm(index){
   poster.material.uniforms.photoMap.value=posterMaps[index]
   info.textContent=films[index].title+' · '+(index+1)+' / '+films.length+' · Hover to browse · Drag to tilt'
  }
  let roomPan=0
  const views=['table','room']
  function view(i,focus=-1){
   readPost.hidden=true
   notebook.settle()
   if(chosen===posterIndex)poster.material.uniforms.photoMap.value=posterMaps[0]
   if(mode!==2)previousView=mode
   root.classList.toggle('inspecting',focus>=0 || i===2)
   if(i===0)roomPan=0
   if(framing)framing.hidden=i!==0 || focus>=0
   if(tuning)tuning.hidden=true
   if(chosen===0 && focus!==0)initial.onProject?.(null)
   raised=-1;mode=i;chosen=-1
   const tableOverview=i===0 && focus<0
   yaw=tableOverview?tableYaw:0
   pitch=tableOverview?tablePitch:0
   onView?.(views[i],targets[focus])
   $('#table').ariaPressed=i===0;$('#room').ariaPressed=i===1
   action.hidden=true;info.textContent=i===2?'Tram 120 · Drag to orbit. Esc to return.':i?'Drag to look around. Try the lamp.':'Pick an object or drag to tilt the desk.'
   if(i===0)tool(true)
   requestFrame()
  }
  $('#table').onclick=()=>view(0);$('#room').onclick=()=>view(1)
  let track=null
  function showStereo(){
   info.textContent=track?'On Spotify · '+track.title+' — '+track.artist:'Afternoon loop'
   const link=track?.songLink
   if(!playing && link?.startsWith('https://open.spotify.com/')){
    action.textContent='Open Spotify ↗'
    action.onclick=()=>window.open(link,'_blank','noopener,noreferrer')
   }else{
    action.textContent=playing?'Pause loop':'Play loop'
    action.onclick=toggle
   }
  }
  function toggle(){
   if(playing){clearInterval(timer);sound.close();playing=false;showStereo();requestFrame();return}
   sound=new AudioContext();let n=0
   function play(){let o=sound.createOscillator(),a=sound.createGain(),t=sound.currentTime;o.frequency.value=[220,330,415,494,370,277,330,247][n++%8];a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(.045,t+.04);a.gain.exponentialRampToValueAtTime(.0001,t+1.55);o.connect(a).connect(sound.destination);o.start();o.stop(t+1.6)}
   play();timer=setInterval(play,430);playing=true;showStereo()
   requestFrame()
  }
  function select(i){
   if(!hits[i])return
   requestFrame()
   if(mode===2)view(previousView)
   if(i===6){
    setNight(!night)
    initial.onThemeChange?.(night?'dark':'light')
    info.textContent=night?'Lights on.':'Afternoon light.'
    return
   }
   if(i===7){info.textContent='The studio assistant is sleeping.';return}
   if(i===chosen){view(mode);return}
   view(mode,i)
   chosen=i
   if(tune && (i===2 || i===shelfIndex || i===posterIndex)){
    tuning.hidden=false
    if(i===2)tune(slideTuning,'Tune lightbox shader')
    if(i===shelfIndex)tune(bookTuning,'Tune book cover shader')
    if(i===posterIndex)tune(posterTuning,'Tune poster shader')
   }
   if(i>=8 && !objects[i]?.path){
    if(i===shelfIndex)showBook(0)
    else if(i===posterIndex)showFilm(0)
    else info.textContent=i===9?'Wireless mouse · Drag to look around.':'Rosetta latte · Drag to look around.'
    action.hidden=false;action.textContent='Back';action.onclick=()=>view(mode)
    return
   }
   action.hidden=false
   if(i===4){showStereo();return}
   if(targets[i]==='about')info.textContent='Learn more about me'
   else if(i===0)showProject(project)
   else info.textContent=['','Field notes · Move across the notebook to flip pages','Select a slide to open its album','Paper studies','','Travel photography'][i]
   if(i===1)showPost(notebook.page)
   const {path,label}=objects[i]
   action.textContent=path?'Open '+label+' ↗':'Rotate study'
   if(i===0){
    action.onclick=()=>{
     const slug=projects[project].slug
     if(initial.onThemeChange && !reduced)prepareWorkTransition(display,cam,host)
     navigate('/work?project='+encodeURIComponent(slug))
    }
   }else action.onclick=path?()=>navigate('/'+path):()=>yaw+=1.57
  }
  // Keep objects reachable by keyboard without a persistent second navigation bar.
  const picker=document.createElement('select')
  picker.className='studio-picker'
  picker.setAttribute('aria-label','Explore studio objects')
  picker.add(new Option('Choose an object',''))
  objects.forEach(({label},i)=>{
   if(label && targets[i])picker.add(new Option(label,String(i)))
  })
  picker.onchange=()=>{
   if(picker.value==='')return
   select(Number(picker.value))
   picker.value=''
   picker.blur()
  }
  host.before(picker)
  function raiseSlide(index){
   if(chosen!==2 || index===raised)return
   raised=index
   info.textContent=index<0?'Select a slide to open its album':covers[index].title+' ↗'
  }
  function hit(e){
   if(mode===2)return -1
   const b=host.getBoundingClientRect();cursor.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(cursor,cam)
   if(chosen===1){
    const page=ray.intersectObject(hits[1],false)[0]
    if(page){
     const index=notebook.move(book.worldToLocal(page.point).x)
     if(posts.length && readPost.dataset.index!==String(index))showPost(index)
     return 1
    }
    notebook.settle()
   }
   if(chosen===2){
    const top=ray.intersectObjects(slides,true)[0]?.object
    raiseSlide(top?slides.indexOf(top.parent):-1)
    if(top)return 2
   }
   if(chosen===posterIndex){
    const print=ray.intersectObject(printArea,false)[0]
    if(!print)return -1
    // Keep the larger room hit target, but scrub only inside the print.
    const local=poster.worldToLocal(print.point)
    if(Math.abs(local.x)>.42*.4 || Math.abs(local.y)>.28*.4)return -1
    const x=.5-local.y/(.28*.8)
    showFilm(Math.min(films.length-1,Math.floor(x*films.length)))
    return posterIndex
   }
   if(chosen===shelfIndex){
    // Leave a dismissible border and fit every book into the center strip.
    const halfWidth=cam.aspect<1?.8:.6
    if(Math.abs(cursor.x)>halfWidth || Math.abs(cursor.y)>.55)return -1
    const slot=(cursor.x/halfWidth+1)*books.length/2-.5
    // A small dead zone prevents repeated flips near a boundary.
    const index=T.MathUtils.clamp(Math.round(slot),0,books.length-1)
    if(index!==shelf.activeBook && Math.abs(slot-shelf.activeBook)>.55)showBook(index)
    return shelfIndex
   }
   const picked=ray.intersectObjects(pickable,false)[0]?.object
   return picked===accessories?0:hits.indexOf(picked)
  }
  function distance(){
   const [a,b]=pointers.values()
   return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
  }
  host.onpointerdown=e=>{
   host.setPointerCapture(e.pointerId)
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(pointers.size>1){
    drag=null
    if(onTable())pinch={distance:distance(),zoom}
    return
   }
   drag={roomPan,x:e.clientX,y:e.clientY,yaw,pitch,center:center.clone(),pan:onTable() && moving}
  }
  host.onpointermove=e=>{
   if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(pinch && pointers.size===2){setZoom(pinch.zoom*distance()/pinch.distance);return}
   if(drag){
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.hypot(dx,dy)>5||drag.moved){
     drag.moved=true
     if(chosen===1 && e.pointerType==='touch'){hit(e);return}
     if(chosen===shelfIndex){hit(e);return}
     if(chosen===posterIndex){
      if(e.pointerType==='touch' && Math.abs(dx)>Math.abs(dy)){hit(e);return}
      yaw=T.MathUtils.clamp(drag.yaw+dx*.006,-.65,.65)
      pitch=T.MathUtils.clamp(drag.pitch+dy*.006,-.45,.45)
      return
     }
     if(mode===1 && chosen===-1 && cam.aspect<1){
      roomPan=T.MathUtils.clamp(drag.roomPan-dx*camera.span/host.clientWidth,-3.8,3.8)
      pitch=drag.pitch+dy*.002
     }else if(drag.pan){
      const {angle,tilt}=camera
      const unit=camera.tableSpan(zoom)/host.clientWidth
      const down=dy/Math.max(.35,Math.cos(tilt))
      center.x=T.MathUtils.clamp(drag.center.x-unit*(dx*Math.cos(angle)+down*Math.sin(angle)),-3.4,3.4)
      center.z=T.MathUtils.clamp(drag.center.z-unit*(down*Math.cos(angle)-dx*Math.sin(angle)),-2.1,2.1)
     }else{
      yaw=drag.yaw+dx*.006
      pitch=drag.pitch+dy*.006
     }
    }
    return
   }
   let i=hit(e);host.style.cursor=i<0?'grab':(chosen===shelfIndex||chosen===posterIndex||chosen===1 && i===1)?'ew-resize':'pointer'
  }
  host.onpointerup=host.onpointercancel=e=>{
   pointers.delete(e.pointerId)
   if(e.type==='pointerup'&&drag&&!drag.moved){
    const i=hit(e)
    if(chosen===0 && ray.intersectObject(display,false).length){
     const link=preview?.querySelector('[data-read-case]')?.getBoundingClientRect()
     if(link && e.clientX>=link.left && e.clientX<=link.right && e.clientY>=link.top && e.clientY<=link.bottom){
      navigate('/work/'+projects[project].slug)
     }else showProject(project+1)
    }
    else if(i===chosen && targets[i]==='about')action.click()
    else if(chosen===2 && raised>=0)navigate(covers[raised].href)
    else if(i>=0){if(!(chosen===1 && i===1 && posts.length) && chosen!==shelfIndex && chosen!==posterIndex)select(i)}
    else if(!onTable())view(mode)
   }
   drag=null;pinch=null
  }
  host.onpointerleave=()=>{notebook.settle();raiseSlide(-1);requestFrame()}

  window.addEventListener('keydown',e=>{if(e.key==='Escape')view(mode===2?previousView:mode);requestFrame()},{signal:events.signal})
  const start=initial.focus?targets.indexOf(initial.focus):-1
  view(views.includes(initial.view)?views.indexOf(initial.view):1,start)
  if(start>=0 && targets[start] && mode!==2)select(start)
  resize()
  let last=0,route=10
  function shouldLoop(){
   return hostVisible && !document.hidden && !reduced
  }
  requestFrame=()=>{
   if(frameQueued || document.hidden || !hostVisible)return
   frameQueued=true
   animation=requestAnimationFrame(frame)
  }
  function frame(ms){
   frameQueued=false
   let t=ms/1000,dt=Math.min(.1,t-last);last=t
   const k=reduced || ms===0?1:1-Math.exp(-dt*6)
   notebook.update(dt,reduced,chosen===1)
   lightbox.update(raised,t,k,reduced)
   shelf.updateShelf(chosen===shelfIndex,dt,reduced)
   const inspect=mode===2
   if(!reduced && !inspect)route=(route+dt*.92)%28
   tram.position.z=inspect?-7.5:route-14
   camera.update(k,mode,chosen,center,roomPan,yaw,pitch,zoom)
   lighting.update(night,k)
   if(!reduced){
    if(cat)cat.scale.y=1+.033*Math.sin(t*2)
    earth.rotation.y+=(-3.26+.19*Math.sin(t*.25)-earth.rotation.y)*k
   }
   updateStereo(t,!!track || playing,reduced)
   updateSteam(reduced?1.2:t)
   r.render(scene,cam)
   if(preview){
    const show=chosen===0
    preview.hidden=!show
    if(show){
     if(!previewWidth || !previewHeight){
      previewWidth=preview.offsetWidth
      previewHeight=preview.offsetHeight
     }
     if(previewWidth && previewHeight)projectFinder(preview,display,cam,previewWidth,previewHeight)
    }else{
     previewWidth=0;previewHeight=0
    }
   }
   if(shouldLoop())requestFrame()
  }
  frame(0)
  reducedQuery.addEventListener('change',()=>{
   reduced=reducedQuery.matches
   requestFrame()
  },{signal:events.signal})
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden){
    cancelAnimationFrame(animation)
    frameQueued=false
   }else requestFrame()
  },{signal:events.signal})
  const hostObserver=new IntersectionObserver(([entry])=>{
   hostVisible=Boolean(entry?.isIntersecting)
   if(hostVisible)requestFrame()
   else{
    cancelAnimationFrame(animation)
    frameQueued=false
   }
  })
  hostObserver.observe(host)
  events.signal.addEventListener('abort',()=>hostObserver.disconnect(),{once:true})
  root.addEventListener('pointerdown',requestFrame,{signal:events.signal})
  root.addEventListener('pointermove',requestFrame,{signal:events.signal})
  root.addEventListener('pointerup',requestFrame,{signal:events.signal})
  root.addEventListener('wheel',requestFrame,{passive:true,signal:events.signal})
  root.addEventListener('click',requestFrame,{signal:events.signal})
  root.addEventListener('input',requestFrame,{signal:events.signal})
  // Leave the first paint and the loader reveal free of optional scenery.
  const tramTimer=setTimeout(()=>{
   import('./tram-model.js')
    .then(async ({addTrams})=>{
     await addTrams(tram,souvenir,events.signal)
     if(!events.signal.aborted)requestFrame()
    })
    .catch(error=>console.warn('Could not load tram artwork',error))
  },800)
  events.signal.addEventListener('abort',()=>clearTimeout(tramTimer),{once:true})
  if(location.protocol!=='file:'){
   const stop=watchNowPlaying(next=>{
    track=next
    if(chosen===4)showStereo()
    requestFrame()
   })
   events.signal.addEventListener('abort',stop,{once:true})
  }

  return ()=>{
   cancelAnimationFrame(animation)
   picker.remove()
   observer.disconnect()
   events.abort()
   clearInterval(timer)
   if(sound && sound.state!=='closed')sound.close()
   const resources=new Set([...posterMaps,...finder.maps.values()])
   for(const item of [scene,...pickable])item.traverse(mesh=>{
    if(mesh.geometry)resources.add(mesh.geometry)
    if(mesh.isInstancedMesh)resources.add(mesh)
    for(const material of [mesh.material].flat()){
     if(!material)continue
     resources.add(material)
     for(const value of Object.values(material))if(value?.isTexture)resources.add(value)
     if(material.uniforms?.photoMap)resources.add(material.uniforms.photoMap.value)
    }
   })
   for(const resource of resources)resource.dispose()
   lighting.sun.shadow.dispose()
   r.dispose()
   r.domElement.remove()
   $('#shape')?.replaceChildren()
   $('#ranges')?.querySelectorAll('label:not(:first-child)').forEach(label=>label.remove())
  }
}
