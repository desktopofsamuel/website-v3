#!/bin/sh
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
esbuild offline.js --bundle --minify --loader:.webp=dataurl ${THREE_PATH:+--alias:three="$THREE_PATH"} --outfile="$tmp"
node - "$tmp" <<'JS'
const fs=require('fs')
Promise.all([require('./slides.cjs'),require('./poster.cjs'),require('./books.cjs'),require('./work.cjs')]).then(async ([slides,poster,books,work]) => {
const assets={slides,films:poster,books,work}
const directory='../public/studio'
fs.mkdirSync(directory,{recursive:true})
const manifest={}
for(const [kind,items] of Object.entries(assets)){
 manifest[kind]=items.map(({url,...item},index)=>{
  const file=kind+'-'+index+'.jpg'
  fs.writeFileSync(directory+'/'+file,Buffer.from(url.split(',')[1],'base64'))
  return {...item,url:'/studio/'+file}
 })
}
fs.writeFileSync('manifest.json',JSON.stringify(manifest,null,2)+'\n')
if(process.env.STUDIO_ORIGIN)await require('./render-finder.cjs')(process.env.STUDIO_ORIGIN,work)
for(const item of work){
 item.textures={}
 for(const theme of ['light','dark']){
  const file=directory+'/finder-'+item.slug+(theme==='dark'?'-dark':'')+'.webp'
  item.textures[theme]='data:image/webp;base64,'+fs.readFileSync(file).toString('base64')
 }
 delete item.url
}
const posts='../.contentlayer/generated/Post/_index.json'
if(fs.existsSync(posts))assets.posts=JSON.parse(fs.readFileSync(posts,'utf8'))
 .filter(post=>!post.page && !post.draft)
 .sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))
 .slice(0,10).map(({title,date,slug})=>({title,date,slug}))
const code = fs.readFileSync(process.argv[2],'utf8').replace('__STUDIO_ASSETS__', () => JSON.stringify(assets).replace(/</g,'\\u003c'))
const html=fs.readFileSync('index.html','utf8')
 .replace('/* STYLE */',()=>fs.readFileSync('studio.css','utf8'))
 .replace('/* LOGO */',()=>fs.readFileSync('logo.svg','utf8'))
 .replace('/* APP */',()=>code)
fs.writeFileSync('../studio.html',html)
})
JS
