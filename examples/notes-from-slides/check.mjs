import assert from 'node:assert/strict'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { chromium } from 'playwright-chromium'
import { findContentOverflows } from '../../shared/overflow.mjs'

const base = process.argv[2] || 'http://127.0.0.1:3061/'
const output = fileURLToPath(new URL('../../artifacts/notes-demo/', import.meta.url))
const sourcePath = new URL('./slides.md', import.meta.url)
const source = await readFile(sourcePath, 'utf8')
const require = createRequire(import.meta.url)
const { PDFDocument } = createRequire(require.resolve('@slidev/cli/bin/slidev.mjs'))('pdf-lib')
await mkdir(output, { recursive: true })
const browser = await chromium.launch()
const errors = []
const shared = []
const ready = async page => {
  await page.waitForFunction(() => !document.querySelector('.slidev-slide-loading'))
  await page.evaluate(() => document.fonts.ready)
}
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => localStorage.setItem('slidev-wake-lock', 'false'))
  for (const [i, id] of ['loss', 'mean', 'line'].entries()) {
    const no = i + 1
    await page.goto(`${base}${no}`)
    const content = page.locator(`#slide-content .slidev-page-${no} .content-inner`)
    await content.waitFor()
    await ready(page)
    shared.push(await content.innerText())
    assert.doesNotMatch(await content.innerText(), /讲师提示|练习 \d|从三个候选值开始/)
    assert.deepEqual(await page.locator(`#slide-content .slidev-page-${no} .slidev-layout`).evaluate(findContentOverflows), [], `slide ${no} overflow`)
    await page.locator('#slide-content').screenshot({ path: `${output}/slide-${no}.png` })
    await page.locator(`#slide-content .slidev-page-${no} .lesson-notes-link`).click()
    await page.locator(`#handout-notes-${no} .handout-public-notes`).waitFor()
    assert.equal(new URL(page.url()).hash, `#${id}`)
    await page.waitForFunction(id => document.getElementById(id).getBoundingClientRect().top < 90, id)
    await page.locator(`#${id} .lecture-chapter-heading > a`).click()
    await page.waitForURL(`${base}${no}`)
  }
  await page.goto(`${base}lecture-notes?print=true`)
  await page.locator('#handout-notes-3 .handout-public-notes').waitFor()
  assert.equal(await page.locator('.lecture-chapter').count(), 3)
  assert.doesNotMatch(await page.locator('main').innerText(), /讲师提示/)
  for (let i = 0; i < 3; i++) {
    const core = page.locator('.lesson-reading').nth(i)
    const sourceBody = shared[i].split('\n').slice(1).join('\n').trim()
    assert.equal((await core.innerText()).trim(), sourceBody, 'shared body is the compiled slide content')
  }
  assert.ok(await page.locator('.handout-public-notes .katex').count() > 0)
  for (const [device, viewport] of [['desktop', { width: 1440, height: 1000 }], ['mobile', { width: 390, height: 844 }]]) {
    await page.setViewportSize(viewport)
    await page.reload()
    await page.locator('#handout-notes-3 .handout-public-notes').waitFor()
    for (const compare of [false, true]) {
      const mode = compare ? 'comparison' : 'reading'
      await page.getByRole('button', { name: compare ? '对照幻灯片' : '阅读讲义', exact: true }).click()
      if (compare) {
        for (const [i, frame] of (await page.locator('iframe').all()).entries()) {
          await frame.scrollIntoViewIfNeeded()
          const actual = frame.contentFrame().locator(`.slidev-page-${i + 1} .content-inner`)
          await actual.waitFor()
          assert.equal(await actual.innerText(), shared[i], 'comparison embeds the actual corresponding slide')
        }
      }
      await ready(page)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${device} ${mode} width`)
      await page.evaluate(() => scrollTo(0, 0))
      await page.screenshot({ path: `${output}/${device}-${mode}.png`, fullPage: true })
      await page.screenshot({ path: `${output}/${device}-${mode}-top.png` })
    }
  }
  await page.getByRole('button', { name: '阅读讲义', exact: true }).click()
  await page.pdf({ path: `${output}/lecture-notes.pdf`, preferCSSPageSize: true, printBackground: true, tagged: true })
  const notesPDF = await PDFDocument.load(await readFile(`${output}/lecture-notes.pdf`))
  await page.close()
  const printPage = await browser.newPage()
  await printPage.goto(`${base}print?print=true`)
  await printPage.locator('.print-slide-container .slidev-layout').nth(2).waitFor()
  await ready(printPage)
  await printPage.pdf({ path: `${output}/slides.pdf`, preferCSSPageSize: true, printBackground: true })
  const slidePDF = await PDFDocument.load(await readFile(`${output}/slides.pdf`))
  assert.equal(slidePDF.getPageCount(), 3)
  await copyFile(`${output}/slides.pdf`, `${output}/site/slidev-exported.pdf`)
  assert.equal(await readFile(sourcePath, 'utf8'), source)
  assert.deepEqual(errors, [])
  const result = `Passed: 3 slides; shared compiled content; reciprocal links; public notes and math; presenter notes absent from reading DOM; no slide overflow; desktop/mobile reading/comparison; PDFs (${slidePDF.getPageCount()} slide pages, ${notesPDF.getPageCount()} notes pages); unchanged source; no browser exceptions.\n`
  await writeFile(`${output}/checks.txt`, result)
  console.log(result.trim())
} finally { await browser.close() }
