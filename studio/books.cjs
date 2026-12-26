const fs = require('node:fs')
const sharp = require('sharp')
const {readingFeed} = require('../lib/reading-feed.cjs')
const run = require('node:util').promisify(require('node:child_process').execFile)
async function download(url) {
  const {stdout} = await run('curl',['-fsS','--proto','=https','--max-time','12',url],
    {encoding:'buffer',maxBuffer:5*1024*1024})
  return stdout
}
const usable = book => book.name && book.cover?.startsWith('https://oku.ams3.cdn.digitaloceanspaces.com/covers/')
module.exports = (async () => {
  try {
    let books = await download('https://desktopofsamuel.com/api/books')
      .then(data => JSON.parse(data).filter(usable)).catch(() => [])
    if (!books.length) books = (await readingFeed(async url => (await download(url)).toString())).filter(usable)
    if (!books.length) throw new Error('No covers available')
    const covers = await Promise.all(books.slice(0,4).map(async ({name,cover}) => {
      const {data,info} = await sharp(await download(cover)).trim({background:'#ffffff',threshold:12}).resize({height:640,withoutEnlargement:true})
        .jpeg({quality:90}).toBuffer({resolveWithObject:true})
      return {name,ratio:info.width/info.height,data}
    }))
    covers.forEach(({data},i) => fs.writeFileSync('book-'+i+'.jpg',data))
    fs.writeFileSync('books.json',JSON.stringify(covers.map(({name,ratio})=>({name,ratio})),null,2)+'\n')
  } catch (error) {
    console.warn('Using cached studio books:',error.message)
  }
  const shelf = []
  const dataUrl = bytes => 'data:image/jpeg;base64,'+bytes.toString('base64')
  try {
    const cached = JSON.parse(fs.readFileSync('books.json'))
    cached.forEach((book,i) => {
      const file = 'book-'+i+'.jpg'
      if (fs.existsSync(file)) shelf.push({...book,url:dataUrl(fs.readFileSync(file))})
    })
  } catch (error) {
    console.warn('Using shelf favorites only:',error.message)
  }
  // Keep favorites independent of the refreshed feed cache.
  const favorites = [
    {name:'The Three-Body Problem',file:'threebody.jpg'},
    {name:'The Design of Everyday Things',file:'everyday.jpg'}
  ]
  const titleKey = name => name.split(':')[0].toLowerCase().replace(/[^a-z0-9]/g,'')
  for (const {name,file} of favorites) {
    if (shelf.some(book => titleKey(book.name) === titleKey(name))) continue
    const bytes = fs.readFileSync(file)
    const {width,height} = await sharp(bytes).metadata()
    shelf.push({name,ratio:width/height,url:dataUrl(bytes)})
  }
  return shelf
})()
