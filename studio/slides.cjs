// Read the same album covers as the website. Only thumbnails go into the offline studio.
const fs = require('node:fs')
const sharp = require('sharp')
const albums = [
  '2019-Portugal-Lisbon', '2019-Morocco-Sahara', '2024-Miho',
  '2019-Morocco-Chefchaouen', '2018-USA-NYC-Manhattan', '2025-Okinawa'
]
module.exports = Promise.all(albums.map(async album => {
  const mdx = fs.readFileSync('../content/photo/' + album + '.mdx', 'utf8')
  const cover = mdx.match(/^cover: "(.+)"/m)[1]
  const title = mdx.match(/^title: "(.+)"/m)[1]
  const bytes = await sharp('../public' + cover).rotate().resize(480,320).jpeg({quality:85}).toBuffer()
  return { title, url: 'data:image/jpeg;base64,' + bytes.toString('base64') }
}))
