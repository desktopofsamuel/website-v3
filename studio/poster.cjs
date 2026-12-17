// Refresh the one offline poster when the studio is built. Keep the last
// successful print when the feed or the image host is unavailable.
const fs = require('node:fs')
const {execFileSync} = require('node:child_process')
const sharp = require('sharp')
function download(url) {
  return execFileSync('curl',['-fsSL','--proto','=https','--max-time','8',url],{maxBuffer:5*1024*1024})
}
module.exports = (async () => {
  try {
    const films = JSON.parse(download('https://desktopofsamuel.com/api/films'))
    const film = films.find(f => f.image?.startsWith('https://a.ltrbxd.com/'))
    if (!film) throw new Error('No poster available')
    const image = await sharp(download(film.image)).resize(600,900).jpeg({quality:90}).toBuffer()
    fs.writeFileSync('poster.jpg',image)
    console.log('Studio poster:',film.name)
  } catch (error) {
    console.warn('Using cached studio poster:',error.message)
  }
  return 'data:image/jpeg;base64,'+fs.readFileSync('poster.jpg').toString('base64')
})()
