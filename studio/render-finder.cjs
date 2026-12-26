const { chromium } = require('@playwright/test')
const sharp = require('sharp')
const path = require('node:path')

async function launchBrowser() {
  if (process.env.CHROMIUM_PATH) return chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  // Vercel's build image lacks the shared libraries required by Playwright's browser.
  if (process.env.VERCEL && process.platform === 'linux') {
    const { default: serverless } = await import('@sparticuz/chromium')
    return chromium.launch({
      executablePath: await serverless.executablePath(),
      args: serverless.args,
    })
  }
  try {
    return await chromium.launch()
  } catch (error) {
    if (!error.message.includes("Executable doesn't exist")) throw error
    require('node:child_process').execFileSync(process.execPath, [
      require.resolve('@playwright/test/cli'), 'install', '--only-shell', 'chromium',
    ], { stdio: 'inherit' })
    return chromium.launch()
  }
}

// Capture the same FinderBar and Finder that StudioFinder projects on focus.
module.exports = async function renderFinder(origin, work) {
  const browser = await launchBrowser()
  try {
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({
        viewport: { width: 1400, height: 1200 },
        reducedMotion: 'reduce',
        colorScheme: theme,
      })
      await page.addInitScript(value => localStorage.setItem("theme", value), theme)
      for (const { slug, name } of work) {
        const url = new URL('/work', origin)
        url.search = new URLSearchParams({ view: 'finder', project: slug })
        await page.goto(url.href, { waitUntil: 'domcontentloaded' })
        const monitor = page.locator('[data-work-screen][data-mode="finder"] > div').first()
        await monitor.getByRole('heading', { name, exact: true }).waitFor()
        await monitor.evaluate(async el => {
          el.style.width = '832px'
          await Promise.all([...el.querySelectorAll('img')].map(img => img.decode()))
          await document.fonts.ready
        })
        const dark = await page.evaluate(() => document.documentElement.classList.contains('dark'))
        if (dark !== (theme === 'dark')) throw new Error('Unexpected Finder theme for ' + slug)
        const frame = await monitor.screenshot({ animations: 'disabled' })
        await sharp(frame).resize(832, 509).webp({ quality: 94 })
          .toFile(path.join(__dirname, '../public/studio', 'finder-' + slug + (dark ? '-dark' : '') + '.webp'))
      }
      await page.close()
    }
  } finally {
    await browser.close()
  }
}

// Use the production app so the export includes the final CSS and fonts.
async function exportBuiltFinder() {
  const next = require('next')
  const { createServer } = require('node:http')
  const { once } = require('node:events')
  const app = next({ dev: false })
  const server = createServer(app.getRequestHandler())
  try {
    await app.prepare()
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const origin = 'http://127.0.0.1:' + server.address().port
    await module.exports(origin, require('./manifest.json').work)
  } finally {
    server.close()
    await app.close()
  }
}

if (require.main === module) {
  exportBuiltFinder().catch(error => { console.error(error); process.exitCode = 1 })
}
