// From the repo root, after rebuilding the studio assets:
// pnpm exec node studio/render-work-desk.cjs
const {chromium}=require('@playwright/test')
const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
const sharp=require('sharp')

async function render(){
 const assets=JSON.parse(fs.readFileSync('studio/manifest.json','utf8'))
 for(const items of Object.values(assets)){
  for(const item of items)item.url='data:image/jpeg;base64,'+fs.readFileSync('public'+item.url).toString('base64')
 }
 const bundle=execFileSync('esbuild',['--bundle','--loader:.png=dataurl','--format=iife','--log-level=error'],{
  maxBuffer:16*1024*1024,input:`
   import * as T from 'three'
   import {buildStudio} from './studio/model.js'
   window.renderDesk=async assets=>{
    const renderer=new T.WebGLRenderer({antialias:true})
    renderer.setSize(2560,2560)
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFSoftShadowMap
    const scene=new T.Scene()
    scene.background=new T.Color(0xf6f1e6)
    const loaded=new Promise(resolve=>T.DefaultLoadingManager.onLoad=resolve)
    const {display,lighting,earth,updateSteam}=buildStudio(scene,renderer,document.body,{...assets,posts:[]})
    await loaded
    updateSteam(1.2)
    lighting.update(false,1)
    earth.rotation.y=-3.26
    display.material.map=null
    display.material.color.set(0x18242d)
    // The 2.08-unit display fills exactly 40% of the square plate.
    const cam=new T.OrthographicCamera(-2.6,2.6,2.6,-2.6,.1,90)
    const center=display.getWorldPosition(new T.Vector3())
    cam.position.copy(center).addScaledVector(display.getWorldDirection(new T.Vector3()),30)
    cam.lookAt(center)
    renderer.render(scene,cam)
    return renderer.domElement.toDataURL('image/png').split(',')[1]
   }`
 })
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage()
  await page.addScriptTag({content:bundle.toString()})
  const pixels=await page.evaluate(data=>window.renderDesk(data),assets)
  await sharp(Buffer.from(pixels,'base64')).webp({quality:90}).toFile('public/studio/work-desk.webp')
 }finally{await browser.close()}
}
render().catch(error=>{console.error(error);process.exitCode=1})
