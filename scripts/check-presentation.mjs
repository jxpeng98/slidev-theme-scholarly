import assert from 'node:assert/strict'
import path from 'node:path'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-chromium'
import { preview } from 'vite'
import { createServer, resolveOptions } from '@slidev/cli'

async function checkReadingFlow(page, media) {
  await page.emulateMedia({ media })
  const bodies = await page.locator('.notes-flow .notes-reading-body').evaluateAll(elements =>
    elements.map(element => {
      const body = element.getBoundingClientRect()
      const frame = element.closest('.slidev-page').getBoundingClientRect()
      return { top: body.top, bottom: body.bottom, height: body.height, frameHeight: frame.height }
    }))
  const label = `Live notes at ${page.viewportSize().width}px (${media})`
  assert.ok(bodies.length >= 2, `${label}: expected adjacent reading bodies`)
  for (const [index, body] of bodies.entries()) {
    assert.ok(body.height > 0 && body.frameHeight + 1 >= body.height,
      `${label}: frame ${index + 1} is ${body.frameHeight}px for a ${body.height}px body`)
    if (index > 0)
      assert.ok(body.top >= bodies[index - 1].bottom - 1, `${label}: bodies ${index} and ${index + 1} overlap`)
  }
  console.log(`${label}: ${bodies.length} bodies fit their frames without overlap`)
}

// Slidev ignores its shortcuts while a button or link keeps focus, so clickers would stop working.
async function assertKeysNavigate(page, label) {
  assert.ok(await page.evaluate(() => !['BUTTON', 'A'].includes(document.activeElement?.tagName)), `${label}: focus stayed on a control`)
  const at = page.url()
  await page.keyboard.press('PageDown')
  await page.waitForURL(url => url.href !== at)
  await page.keyboard.press('PageUp')
  await page.waitForURL(url => url.href === at)
}

// Outlast a smooth scroll so a late re-centring cannot slip between polls.
async function assertStays(page, predicate, label) {
  await page.waitForFunction(predicate)
  await page.waitForTimeout(600)
  assert.ok(await page.evaluate(predicate), `${label} did not hold`)
}

const output = path.resolve('artifacts/classroom')
await mkdir(output, { recursive: true })
const servers = []
const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
await context.addInitScript(() => { try { localStorage.setItem('slidev-wake-lock', 'false') } catch {} })
const errors = []
context.on('page', page => page.on('pageerror', error => errors.push(error.message)))
try {
  const options = await resolveOptions({ entry: path.resolve('examples/classroom/slides.md') }, 'dev')
  const dev = await createServer(options, { server: { host: '127.0.0.1', port: 0 }, logLevel: 'error', clearScreen: false })
  await dev.listen(); servers.push(dev)
  const site = await preview({ configFile: false, build: { outDir: path.join(output, 'site') }, preview: { host: '127.0.0.1', port: 0 } })
  servers.push({ close: () => new Promise(resolve => site.httpServer.close(resolve)) })
  const base = server => `http://127.0.0.1:${server.httpServer.address().port}`
  const results = []
  for (const [name, url] of [['dev', `${base(dev)}/1`], ['build', `${base(site)}/slides/#/1`]]) {
    console.log('Checking', name)
    const page = await context.newPage()
    await page.goto(url, { waitUntil: 'networkidle' })
    const bar = page.locator('.scholarly-presentation-bar')
    await bar.waitFor()
    assert.equal(await bar.count(), 1)
    assert.equal(await page.locator('#slide-container > div:has(> nav)').isVisible(), false)
    await bar.getByRole('button', { name: '下一步', exact: true }).click()
    await page.waitForURL(url => url.href.includes('clicks=1'))
    const before = page.url()
    await bar.getByRole('button', { name: '全屏', exact: true }).click()
    await page.waitForFunction(() => !!document.fullscreenElement)
    await bar.getByRole('button', { name: '退出全屏', exact: true }).click()
    await page.waitForFunction(() => !document.fullscreenElement)
    await bar.getByRole('button', { name: '更多', exact: true }).click()
    assert.ok(await page.locator('#slide-container > div:has(> nav)').isVisible())
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('#slide-container > div:has(> nav)').isVisible(), false)
    if (name === 'dev') {
      await bar.getByRole('button', { name: '更多', exact: true }).click()
      await page.getByTitle('Presenter Mode', { exact: true }).click()
      await bar.waitFor({ state: 'hidden' })
      await page.getByTitle('Play Mode', { exact: true }).click()
      await bar.waitFor()
      assert.equal(await page.locator('#slide-container > div:has(> nav)').isVisible(), false)
    }
    await bar.getByRole('link', { name: '阅读讲义', exact: true }).click()
    await page.locator('.notes-unit').first().waitFor()
    await page.waitForFunction(() => !document.querySelector('[data-notes-ready="false"]'))
    assert.doesNotMatch(await page.locator('.scholarly-notes').innerText(), /PRIVATE_/)
    if (name === 'dev') {
      const desktop = page.viewportSize()
      await checkReadingFlow(page, 'screen')
      await page.setViewportSize({ width: 390, height: 844 })
      await checkReadingFlow(page, 'screen')
      await page.setViewportSize(desktop)
      await checkReadingFlow(page, 'print')
      await page.emulateMedia({ media: null })
    }
    const atContent = () => {
      const title = document.querySelector('.notes-cover h1').getBoundingClientRect()
      const toolbar = document.querySelector('.notes-toolbar').getBoundingClientRect()
      return title.top >= toolbar.bottom - 1 && title.bottom <= innerHeight && document.activeElement?.id === 'notes-content'
    }
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 })
      for (const selector of ['.notes-skip', '.notes-end > a']) {
        await page.locator(selector).focus()
        await page.keyboard.press('Enter')
        await assertStays(page, atContent, `${name} ${selector} at ${width}px`)
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 })
    const back = page.locator('.notes-toolbar > a')
    await page.waitForFunction(href => document.querySelector('.notes-toolbar > a')?.href === href, before)
    await page.evaluate(() => scrollTo(0, 250))
    await page.waitForTimeout(100)
    assert.equal(await page.locator('.notes-toolbar').evaluate(el => el.getBoundingClientRect().top), 0)
    await back.click()
    await page.waitForURL(before)
    await bar.waitFor()
    await bar.getByRole('link', { name: '阅读讲义', exact: true }).click()
    await assertStays(page, () => Math.abs(scrollY - 250) < 10, `${name} reading position`)
    await page.locator('.notes-toolbar > a').click()
    await bar.waitFor()
    const trigger = bar.locator('.beamer-nav-button-toc')
    const panel = page.locator('.footer-toc-panel')
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 })
      await trigger.focus()
      await page.keyboard.press('Enter')
      await panel.locator('[data-preview-no="1"]:focus').waitFor()
      const buttons = panel.getByRole('button')
      await buttons.last().focus()
      await page.keyboard.press('Tab')
      assert.ok(await buttons.first().evaluate(el => el === document.activeElement))
      await page.keyboard.press('Shift+Tab')
      assert.ok(await buttons.last().evaluate(el => el === document.activeElement))
      await page.keyboard.press('Escape')
      await panel.waitFor({ state: 'hidden' })
      assert.ok(await trigger.evaluate(el => el === document.activeElement))
    }
    // Run after the Notes checks so pointer interactions do not shift their dev-server timing.
    await page.setViewportSize({ width: 1440, height: 900 })
    await bar.getByRole('button', { name: '全屏', exact: true }).click()
    await page.waitForFunction(() => !!document.fullscreenElement)
    await bar.getByRole('button', { name: '退出全屏', exact: true }).click()
    await page.waitForFunction(() => !document.fullscreenElement)
    await assertKeysNavigate(page, 'fullscreen clicked')
    await bar.getByRole('button', { name: '更多', exact: true }).click()
    await page.keyboard.press('Escape')
    await assertKeysNavigate(page, 'More clicked, then Escape')
    for (const [label, dismiss] of [
      ['close button', () => panel.locator('.footer-toc-panel-close').click()],
      ['backdrop', () => page.locator('.footer-toc-backdrop').click({ position: { x: 8, y: 8 } })],
      ['Escape', () => page.keyboard.press('Escape')],
    ]) {
      await trigger.click()
      await panel.waitFor()
      await dismiss()
      await panel.waitFor({ state: 'hidden' })
      await assertKeysNavigate(page, `contents opened with the mouse, closed by ${label}`)
    }
    if (!process.env.SCHOLARLY_SKIP_CAPTURE) {
      await page.screenshot({ path: path.join(output, `${name}-desktop.png`) })
      await page.setViewportSize({ width: 390, height: 844 })
      await page.screenshot({ path: path.join(output, `${name}-mobile.png`) })
    }
    const boxes = await page.evaluate(() => ({ slide: document.querySelector('#slide-container').getBoundingClientRect().bottom, bar: document.querySelector('.scholarly-presentation-bar').getBoundingClientRect().top, overflow: document.documentElement.scrollWidth > innerWidth }))
    assert.ok(boxes.slide <= boxes.bar + 1, 'bar must not cover the slide')
    assert.equal(boxes.overflow, false)
    results.push(`${name}: one toolbar, native More, Escape, TOC, Notes privacy, click position and scroll restoration passed`)
    await page.close()
  }
  const offline = await browser.newContext({ offline: true, viewport: { width: 1440, height: 900 } })
  const page = await offline.newPage()
  page.on('pageerror', error => errors.push(error.message))
  const requests = []
  page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()) })
  const html = await readFile(path.join(output, 'slides.html'), 'utf8')
  assert.doesNotMatch(html, /PRIVATE_|从三个候选值开始|课后练习/)
  await page.goto(pathToFileURL(path.join(output, 'slides.html')).href)
  assert.equal(await page.locator('.slide').count(), 3)
  assert.ok(await page.locator('.slide img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0)))
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.locator('output').innerText(), '2 / 3')
  await page.selectOption('select', '2')
  assert.equal(await page.locator('output').innerText(), '3 / 3')
  await page.keyboard.press('Tab')
  await page.locator('main').click({ position: { x: 5, y: 5 } })
  await page.keyboard.press('Home')
  assert.equal(await page.locator('output').innerText(), '1 / 3')
  if (!process.env.SCHOLARLY_SKIP_CAPTURE) {
    await page.screenshot({ path: path.join(output, 'offline-desktop.png') })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.screenshot({ path: path.join(output, 'offline-mobile.png') })
  }
  const transcript = page.locator('.slide.active .transcript')
  const summary = await transcript.locator('summary').boundingBox()
  const toolbar = await page.locator('nav').boundingBox()
  assert.ok(summary.y >= 0 && summary.y + summary.height <= toolbar.y, 'text summary must be visible above toolbar')
  await transcript.locator('summary').click()
  const text = await transcript.locator('pre').innerText()
  assert.equal(text.split('$2,4,6$').length - 1, 1)
  assert.ok(text.includes('L(a) = \\sum_{i=1}^{n}(y_i-a)^2'))
  assert.deepEqual(requests, [])
  assert.deepEqual(errors, [])
  results.push(`offline: 3 final frames, no Notes/private content, keyboard and contents work, zero HTTP requests; ${Buffer.byteLength(html)} bytes`)
  await writeFile(path.join(output, 'checks.txt'), results.join('\n') + '\n')
  console.log(results.join('\n'))
} finally {
  await browser.close()
  for (const server of servers) await server.close()
}
