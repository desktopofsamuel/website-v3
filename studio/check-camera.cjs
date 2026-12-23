// Run from the repo root with pnpm exec node studio/check-camera.cjs.
const {execFileSync}=require('node:child_process')
const {chromium}=require('@playwright/test')

async function check(){
  const bundle=execFileSync('esbuild',[
    'studio/check-depth.js','--bundle','--loader:.webp=dataurl','--format=iife',
    '--global-name=depthTest','--log-level=error'
  ],{maxBuffer:16*1024*1024})
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  try{
    const page=await browser.newPage()
    await page.addScriptTag({content:bundle.toString()})
    console.log(await page.evaluate(()=>depthTest.run()))
  }finally{
    await browser.close()
  }
}
check().catch(error=>{console.error(error);process.exitCode=1})
