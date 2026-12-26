const fs = require('node:fs')
const path = require('node:path')
const sharp = require('sharp')

// Standalone studio builds can run before Contentlayer generates the site.
const index = path.join(__dirname, '../.contentlayer/generated/Work/_index.json')
const projects = fs.existsSync(index)
  ? JSON.parse(fs.readFileSync(index, 'utf8'))
    .filter(work => work.feature === true && work.draft !== true)
    .sort((a,b) => new Date(b.date) - new Date(a.date))
  : [
    {slug:'okx-shark-fin', title:'BETH Shark Fin for OKX Earn', cover:'/static/sharkfin-cover-2.png'},
    {slug:'hsbc', title:'Enhancing Stock Trading Experience for HSBC', cover:'/static/hsbc-crop-cover.png'},
    {slug:'hyperair-fx', title:'Prototyping a Currency Exchange Platform', cover:'/static/FX-Feature.png'},
    {slug:'building-hong-kongs-first-water-dispenser-map', title:"Building Hong Kong's First Water Dispenser Map", cover:'/static/WaterForFree-Cover-v3.png'}
  ]

module.exports = Promise.all(projects.map(async ({title,slug,cover,subtitle,description}) => {
  const image = await sharp(path.join(__dirname, '../public', cover))
    .flatten({background:'#18242d'})
    .resize(832,509,{fit:'contain',background:'#18242d'}).jpeg({quality:88}).toBuffer()
  return {name:title,slug,label:subtitle||title,description:description||'',url:'data:image/jpeg;base64,'+image.toString('base64')}
}))
