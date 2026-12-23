// Refresh the offline set only when every print has downloaded successfully.
const fs = require('node:fs')
const {execFile} = require('node:child_process')
const run = require('node:util').promisify(execFile)
const sharp = require('sharp')
async function download(url) {
  const {stdout} = await run('curl',['-fsSL','--proto','=https','--max-time','15',url],
    {encoding:'buffer',maxBuffer:5*1024*1024})
  return stdout
}
const file = i => i ? 'poster-'+i+'.jpg' : 'poster.jpg'
module.exports = (async () => {
  try {
    const films = JSON.parse(await download('https://desktopofsamuel.com/api/films'))
      .filter(f => f.image?.startsWith('https://a.ltrbxd.com/')).slice(0,5)
    if (!films.length) throw new Error('No posters available')
    const images = await Promise.all(films.map(async film =>
      sharp(await download(film.image)).resize(600,900).jpeg({quality:90}).toBuffer()))
    images.forEach((image,i) => fs.writeFileSync(file(i),image))
    fs.writeFileSync('posters.json',JSON.stringify(films.map(f => f.name),null,2)+'\n')
  } catch (error) {
    console.warn('Using cached studio posters:',error.message)
  }
  return JSON.parse(fs.readFileSync('posters.json')).map((title,i) => ({
    title, url:'data:image/jpeg;base64,'+fs.readFileSync(file(i)).toString('base64')
  }))
})()
