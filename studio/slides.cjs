// Read the same album covers as the website. Only thumbnails go into the offline studio.
const matter = require('gray-matter')
const kebabCase = require('lodash.kebabcase')
const sharp = require('sharp')
const albums = [
  '2019-Portugal-Lisbon', '2019-Morocco-Sahara', '2024-Miho',
  '2019-Morocco-Chefchaouen', '2018-USA-NYC-Manhattan', '2025-Okinawa'
]
module.exports = Promise.all(albums.map(async album => {
  const {title,cover,path} = matter.read('../content/photo/' + album + '.mdx').data
  const href = '/photo/' + (path || kebabCase(title))
  const bytes = await sharp('../public' + cover).rotate().resize(480,320).jpeg({quality:85}).toBuffer()
  return { title, href, url: 'data:image/jpeg;base64,' + bytes.toString('base64') }
}))
