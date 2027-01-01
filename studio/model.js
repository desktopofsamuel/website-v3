import {bindingRows,makeNotebook} from './notebook.js'
import {makeBadge} from './badge.js'
import {makeMouse} from './mouse.js'
import {createFinderDisplay} from './finder.js'
import {makeIMac} from './imac.js'
import {makeLatte} from './latte.js'
import * as T from 'three'
import {setupTuning} from './tuning.js'
import {createPrimitives} from './primitives.js'
import {makeRoom} from './room.js'
import {makeStereo} from './stereo.js'
import {makeGlobe} from './globe.js'
import {makeLighting} from './lighting.js'
import {makeLightbox} from './lightbox.js'
import {makeBookshelf} from './bookshelf.js'
import {createPrintShader} from './print-shader.js'
import {optionalProps,makeCat,makeExperiments} from './optional-props.js'

export async function buildStudio(scene,r,root,{slides:covers,films,books,work,posts},pause,onAsset){
  const tools=createPrimitives(scene)
  const {group,obj,label,rand,tip,cube,red,gold,dark,white,batch}=tools
  const {room,desk,street,tram,chair}=makeRoom(tools)
  const lighting=makeLighting(scene,desk,tools)
  const loader=new T.TextureLoader()
  const shader=createPrintShader()
  const {slideGeometry,slideMaterial,slideTuning,posterTuning,bookTuning}=shader

  if(pause)await pause()
  const imac=group(0,0,-1.47,0,desk)
  const item=(x,z,a)=>group(x,.006,z,a,desk)
  const about=item(-2.26,1.23,.095)
  makeBadge(about,tools)
  const book=item(-.19,1.18,-.1)
  obj(book,dark,0,.045,0,1.62,.09,1.17)
  for(let s of [-1,1]){
   obj(book,white,s*.385,.11,0,.756,.086,1.1,cube,-s*.044)
   for(let j=0;j<9;j++)obj(book,0xbaa991,s*.38,.175,j*.09-.29,.29+rand()*.31,.003,.009)
  }
  const bindingRing=new T.TorusGeometry(.068,.011,8,24)
  for(const z of bindingRows)obj(book,dark,0,.164,z,1,1,1,bindingRing)
  if(!posts.length)label(book,'NOTES',-.4,.182,-.42,.47,.14)
  const pen=group(.55,.21,.05,-.21,book)
  obj(pen,gold,0,0,0,.065,.065,.92)
  obj(pen,red,0,0,.46,.067,.067,.09)
  obj(pen,dark,0,0,-.52,.064,.16,.064,tip,0,-Math.PI/2)

  if(pause)await pause()
  const lightboxBase=item(-2.27,-.22,.035)
  const lightbox=makeLightbox(lightboxBase,covers,loader,r,tools,shader,onAsset)
  const {slides,photos}=lightbox
  const experiments=optionalProps.experiments?item(1.95,1.17,.08):null
  if(experiments)makeExperiments(experiments,tools)
  const stereo=item(-2.33,-1.52,.09)
  const updateStereo=makeStereo(stereo,tools)
  if(pause)await pause()
  const globe=item(2.28,-1.32,0)
  const {earth,souvenir}=makeGlobe(globe,tools)
  const cat=optionalProps.cat?makeCat(tools,chair):null
  const display=makeIMac(imac)
  const finder=createFinderDisplay(loader,display,work,onAsset)
  const mouse=makeMouse(imac)
  const cup=group(2.36,0,1.33,.07,desk)
  const updateSteam=makeLatte(cup)
  // Rotate the slide and its sampling coordinates together for a 2:3 print.
  const posterMaps=films.map(({url})=>{
   const map=loader.load(url,()=>onAsset?.())
   map.colorSpace=T.SRGBColorSpace
   map.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
   return map
  })
  const poster=new T.Mesh(slideGeometry(posterTuning.settings),slideMaterial(posterMaps[0],posterTuning))
  poster.rotation.z=Math.PI/2
  poster.scale.setScalar(5.1)
  poster.position.set(2.12,4.35,-3.094)
  obj(room,dark,2.12,4.35,-3.155,1.72,2.44,.112)
  obj(room,white,2.12,4.35,-3.101,1.615,2.335,.011)
  room.add(poster)

  if(pause)await pause()
  const shelf=makeBookshelf(room,books,loader,tools,shader,onAsset)
  const {jackets}=shelf
  const tuning=root.querySelector('#tuning')
  const tune=tuning && setupTuning(root,slideTuning,profile=>{
   const meshes=profile===bookTuning?jackets:profile===posterTuning?[poster]:photos
   const previous=meshes[0].geometry
   const geometry=slideGeometry(profile.settings)
   for(const mesh of meshes)mesh.geometry=geometry
   previous.dispose()
  })

  // Batch independently moving parts before their static parent.
  for(const assembly of [...slides,earth,stereo,globe,pen,desk,cat,room]){
   if(assembly)batch(assembly)
  }
  batch(street,false)
  if(pause)await pause()
  const notebook=makeNotebook(book,pen,posts)

  const anchors={
    work:imac, about, writing:book, photography:lightboxBase, experiments,
    music:stereo, travel:globe, lamp:lighting.lamp, cat, coffee:cup, mouse
  }
  return {anchors,book,notebook,display,finder,lightbox,poster,posterMaps,shelf,
          lighting,tram,souvenir,earth,cat,updateSteam,updateStereo,tune,slideTuning,posterTuning,bookTuning}
}
