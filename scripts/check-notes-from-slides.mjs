import assert from 'node:assert/strict'
import { readFile, readdir, mkdir, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright-chromium'
import { preview } from 'vite'

const output = path.resolve('artifacts/notes-split')
const shots = path.resolve('.impeccable/review/notes-split')
await mkdir(shots, { recursive: true })
const servers = []
async function serve(directory) {
  const server = await preview({ configFile: false, root: process.cwd(), build: { outDir: directory }, preview: { host: '127.0.0.1', port: 0 } })
  servers.push(server)
  return `http://127.0.0.1:${server.httpServer.address().port}/`
}
const browser = await chromium.launch()
const errors = []
try {
  const base = process.argv[2] || await serve(path.join(output, 'site'))
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  page.on('pageerror', error => errors.push(error.message))
  page.on('requestfailed', request => errors.push(`${request.failure()?.errorText} ${request.url()}`))
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`) })
  await page.goto(`${base}notes/print.html`)
  assert.equal(await page.locator('.notes-unit').count(), 13)
  assert.equal(await page.locator('.notes-section').count(), 7)
  assert.doesNotMatch(await page.locator('main').innerText(), /讲师提示|参考解答/)
  const ids = await page.locator('.notes-unit').evaluateAll(els => els.map(el => el.id))
  assert.equal(new Set(ids).size, 13)
  assert.ok(await page.locator('.notes-source .katex').count() > 30)
  const core = await page.locator('[data-source-slide="1"] .notes-reading-body').evaluate(el => {
    const clone = el.cloneNode(true)
    clone.querySelectorAll('.handout-public-notes').forEach(el => el.remove())
    return clone.textContent.replace(/\s+/g, ' ').trim()
  })
  await page.locator('#loss .notes-unit-heading > a').click()
  await page.waitForURL(`${base}slides/#/1`)
  const slide = page.locator('#slide-content .slidev-page-1 .content-inner')
  await slide.waitFor()
  assert.equal(await slide.evaluate(el => el.textContent.replace(/\s+/g, ' ').trim()), core)
  await page.locator('#slide-content .slidev-page-1 a[aria-label="阅读本页讲义"]').click()
  assert.match(page.url(), /notes\/index.html#loss$/)
  await page.goto(`${base}notes/index.html`)
  assert.equal(await page.locator('.notes-section').count(), 1)
  assert.equal(await page.locator('script[src]').count(), 0)
  const chapters = await page.locator('.notes-outline a').evaluateAll(els => els.map(el => el.href))
  for (const chapter of chapters) {
    await page.goto(chapter)
    assert.equal(await page.locator('.notes-section').count(), 1)
    assert.ok(await page.locator(new URL(chapter).hash).count())
    assert.equal(await page.locator('.notes-skip').getAttribute('href'), '#notes-content')
  }
  await page.goto(`${base}notes/print.html#uncertainty`)
  await page.waitForFunction(() => document.querySelector('#uncertainty').getBoundingClientRect().top < 100)
  for (const [device, viewport] of [['desktop', { width: 1440, height: 1000 }], ['mobile', { width: 390, height: 844 }]]) {
    await page.setViewportSize(viewport)
    await page.goto(`${base}notes/index.html`)
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.locator('.scholarly-notes').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(250, 248, 245)')
    assert.equal(await page.locator('.notes-cover h1').evaluate(el => parseInt(getComputedStyle(el).fontSize) >= 36), true)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${device} overflow`)
    if (!process.env.SCHOLARLY_SKIP_CAPTURE) {
      await page.screenshot({ path: path.join(shots, `${device}.png`) })
      await page.screenshot({ path: path.join(shots, `${device}-full.png`), fullPage: true })
    }
  }
  await page.keyboard.press('Tab')
  assert.equal(await page.evaluate(() => document.activeElement.textContent), '跳到正文')
  await page.addInitScript(() => { window.print = () => { window.__printed = true } })
  await page.getByRole('button', { name: '打印全文 / 保存 PDF' }).click()
  await page.waitForFunction(() => window.__printed)
  assert.match(page.url(), /notes\/print.html\?print=1$/)
  assert.equal(await page.locator('.notes-unit').count(), 13)
  await page.goto(`${base}notes/index.html?audience=teacher&speakerNotes=true`)
  assert.equal(await page.locator('.scholarly-notes').getAttribute('data-audience'), 'student')
  assert.doesNotMatch(await page.locator('main').innerText(), /讲师提示|参考解答/)
  const noJS = await browser.newContext({ javaScriptEnabled: false })
  const reader = await noJS.newPage()
  await reader.goto(`${base}notes/index.html`)
  assert.match(await reader.locator('#loss').innerText(), /平方/)
  await reader.locator('.notes-page-navigation a').last().click()
  assert.match(reader.url(), /section-2.html$/)
  assert.equal(await reader.locator('.notes-section').count(), 1)
  await noJS.close()
  const teacherBase = await serve(path.join(output, 'teacher'))
  await page.goto(`${teacherBase}notes/print.html`)
  assert.match(await page.locator('main').innerText(), /参考解答/)
  assert.ok(await page.locator('.notes-speaker').count() >= 4)
  for (const name of await readdir(path.join(output, 'site/slides/assets'))) {
    if (!name.endsWith('.js')) continue
    assert.doesNotMatch(await readFile(path.join(output, 'site/slides/assets', name), 'utf8'), /讲师提示|参考解答|手算练习/)
    assert.doesNotMatch(name, /ScholarlyNotes|ScholarlyHandout/)
  }
  assert.equal((await readdir(path.join(output, 'site/notes'), { recursive: true })).filter(name => /\.[cm]?js$/.test(name)).length, 0)
  assert.deepEqual(errors, [])
  // A cold context, then four seconds after load: include Slidev's delayed slide-module imports.
  async function measure(url) {
    const context = await browser.newContext()
    const view = await context.newPage()
    let externalJSBytes = 0
    const bodies = []
    view.on('response', response => {
      if (/javascript/.test(response.headers()['content-type'] || '')) bodies.push(response.body().then(body => { externalJSBytes += body.length }))
    })
    await view.goto(url, { waitUntil: 'networkidle' })
    await view.waitForTimeout(4000)
    await Promise.all(bodies)
    const values = await view.evaluate(() => ({
      domElements: document.querySelectorAll('*').length,
      noteSections: document.querySelectorAll('.notes-section').length,
      slideContainers: document.querySelectorAll('.print-slide-container').length,
      inlineJSBytes: [...document.scripts].filter(script => !script.src).reduce((sum, script) => sum + new TextEncoder().encode(script.textContent).length, 0),
    }))
    await context.close()
    return { ...values, externalJSBytes, totalJSBytes: externalJSBytes + values.inlineJSBytes }
  }
  const metrics = { method: 'Fresh Chromium contexts; local server; decoded JavaScript bytes; 4 seconds after load. DOM and bytes measure resource reduction, not frame rate or real-device latency.', after: {} }
  metrics.after.slides = await measure(`${base}slides/#/1`)
  metrics.after.notesChapter = await measure(`${base}notes/index.html`)
  metrics.after.notesFull = await measure(`${base}notes/print.html`)
  const previous = '/tmp/scholarly-notes-before-split'
  if (await stat(previous).catch(() => null)) {
    const oldBase = await serve(previous)
    metrics.before = { slides: await measure(`${oldBase}1`), notes: await measure(`${oldBase}lecture-notes?print=true`) }
  }
  await writeFile(path.join(output, 'performance.json'), JSON.stringify(metrics, null, 2) + '\n')
  await writeFile(path.join(output, 'browser-checks.txt'), 'Passed: 13 slides / 7 static chapters; shared compiled body; reciprocal slide links; all chapter and cold anchors; math; both editions; native speaker comments; student filtering; no framework JS in Notes; JS-disabled chapter reading; desktop/mobile widths; keyboard; full-document print action; no browser exceptions or missing resources.\n')
  console.log(JSON.stringify(metrics, null, 2))
  console.log('Split same-source Notes browser checks passed.')
} finally {
  await browser.close()
  await Promise.all(servers.map(server => new Promise(resolve => server.httpServer.close(resolve))))
}
