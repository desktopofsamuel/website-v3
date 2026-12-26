const fs = require('node:fs')
const path = require('node:path')

async function syncWork() {
  const file = path.join(__dirname, 'manifest.json')
  const manifest = JSON.parse(fs.readFileSync(file, 'utf8'))
  const work = await require('./work.cjs')
  manifest.work = work.map(({ url, ...project }, index) => {
    const cover = '/studio/work-' + index + '.jpg'
    fs.writeFileSync(path.join(__dirname, '../public', cover), Buffer.from(url.split(',')[1], 'base64'))
    return { ...project, url: cover }
  })
  fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n')
}

syncWork().catch(error => { console.error(error); process.exitCode = 1 })
