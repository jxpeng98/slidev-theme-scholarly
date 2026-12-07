import assert from 'node:assert/strict'
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'
import { chromium } from 'playwright-chromium'
import { createServer, resolveOptions } from '@slidev/cli'
import { exportHandout } from '../cli/handout.mjs'

const root = path.resolve(import.meta.dirname, '..')
const output = path.resolve(process.env.SCHOLARLY_HANDOUT_CHECK_OUT || path.join(tmpdir(), 'scholarly-handout'))
const entry = path.join(root, 'examples', `.handout-check-${randomUUID()}.md`)
// Exercise both the short alias and the original component in the same handout.
const source = (await readFile(path.join(root, 'examples/example-handout.md'), 'utf8'))
  .replace('<HandoutNotes>', '<Notes>').replace('</HandoutNotes>', '</Notes>')
const require = createRequire(import.meta.url)
const { PDFDocument } = createRequire(require.resolve('@slidev/cli/bin/slidev.mjs'))('pdf-lib')
const longNotes = Array.from({ length: 32 }, (_, i) => `Teaching paragraph ${i + 1}: explain each assumption carefully and give learners time to compare their examples before returning to the argument.`).join('\n\n') + '\n\nLONG_NOTES_END'
const publicNotes = Array.from({ length: 12 }, (_, i) => `Public paragraph ${i + 1}: work through the example, identify the assumptions, and explain why the bound holds before moving on to the next result.`).join('\n\n') + '\n\nPUBLIC_NOTES_END\n\n<Theorem id="note-only">Supplementary explanation</Theorem>'
await mkdir(output, { recursive: true })
let browser, server
try {
  browser = await chromium.launch()
  for (const chinese of [false, true]) {
    const variant = chinese ? 'zh-classic' : 'en-wide'
    const deck = (source + '\n---\nlayout: default\n---\n# Additional practice\n\nExplain a boundary case.\n\n---\nlayout: default\n---\n# Review\n\nSummarize the argument.\n').replace('lang: en', `lang: ${chinese ? 'zh' : 'en'}\nrouterMode: ${chinese ? 'hash' : 'history'}`)
      .replace('aspectRatio: 16/9', `aspectRatio: ${chinese ? '4/3' : '16/9'}`)
      .replace('Give learners two minutes for the partner exercise.', longNotes)
      .replace('Ask the group', 'TEACHER_ONLY: Ask the group')
      .replace('This slide stays', 'LIVE_ONLY: This slide stays')
      .replace('## Why the bound holds', `## Why the bound holds\n\n${publicNotes}`)
    await writeFile(entry, deck)
    server = await createServer(await resolveOptions({ entry, remote: chinese ? 'handout-test' : undefined }, 'export'), { server: { port: 0, host: '127.0.0.1' }, clearScreen: false, logLevel: 'error' })
    await server.listen()
    const base = `http://127.0.0.1:${server.httpServer.address().port}${server.config.base}`
    const page = await browser.newPage({ viewport: { width: 1100, height: 1000 } })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') console.error(message.text()) })
    await page.addInitScript(() => localStorage.setItem('slidev-wake-lock', 'false'))
    const go = async (route, params = {}) => {
      const query = new URLSearchParams(params)
      await page.goto(chinese ? `${base}?${query}#${route}?password=handout-test` : `${base}${route}?${query}`)
    }
    for (const [audience, speakerNotes] of [['student', false], ['teacher', false], ['teacher', true]]) {
      await go('handout', { print: 'true', audience, speakerNotes })
      await page.locator('[data-handout-slide="5"] .theorem-number').waitFor().catch(async error => {
        await page.screenshot({ path: path.join(output, `${variant}-failure.png`) })
        console.error(page.url(), await page.locator('body').innerText(), errors)
        throw error
      })
      assert.deepEqual(await page.locator('[data-handout-slide]').evaluateAll(nodes => nodes.map(el => Number(el.dataset.handoutSlide))), [1, 2, 3, 5, 6, 7])
      const body = await page.locator('#scholarly-handout').textContent()
      assert.doesNotMatch(body, /LIVE_ONLY/)
      assert.match(body, /PUBLIC_NOTES_END/)
      assert.equal(await page.locator('.handout-public-notes .theorem-number').count(), 0, 'notes must not claim slide object numbers')
      assert.ok(await page.locator('.handout-public-notes .katex').count() > 0, 'public notes compile mathematics')
      assert.match(await page.locator('.handout-public-notes .scholarly-ref').textContent(), /1.1/)
      assert.equal(await page.locator('.handout-writing-lines').count(), audience === 'student' ? 6 : 0)
      assert.equal((await page.locator('.handout-toolbar span').innerText()).includes(chinese ? '含演讲者备注' : 'With presenter notes'), speakerNotes)
      if (speakerNotes) {
        assert.match(body, /TEACHER_ONLY/)
        assert.match(body, /LONG_NOTES_END/)
      } else {
        assert.doesNotMatch(body, /TEACHER_ONLY|LONG_NOTES_END/)
      }
      assert.equal(await page.locator('.slidev-vclick-hidden').count(), 0, 'final click state must reveal the list')
      assert.equal(await page.locator('.beamer-nav').count(), 0)
      assert.equal(await page.locator('[data-handout-slide="5"] .theorem-number').textContent(), 'A.1')
      await page.locator('.handout-toolbar button').focus()
      assert.equal(await page.locator('.handout-toolbar button').evaluate(el => document.activeElement === el), true)
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path: path.join(output, `${variant}-${audience}${speakerNotes ? "-presenter-notes" : ""}.png`) })
    }
    await go('handout', { print: 'true', layout: 'compact', perPage: '6', range: '2,4-5', paper: 'letter' })
    await page.locator('[data-handout-slide="5"] .theorem-number').waitFor()
    assert.deepEqual(await page.locator('[data-handout-slide]').evaluateAll(nodes => nodes.map(el => Number(el.dataset.handoutSlide))), [2, 5])
    assert.equal(await page.locator('.handout-notes').count(), 0)
    assert.equal(await page.locator('.handout-public-notes').count(), 0)
    await page.screenshot({ path: path.join(output, `${variant}-compact.png`) })
    await go('handout', { print: 'true', range: '4' })
    await page.locator('.handout-empty').waitFor()
    assert.equal(await page.locator('.handout-toolbar button').isDisabled(), true)
    await go('handout', { print: 'true', audience: 'invalid' })
    await page.locator('.handout-error').waitFor()
    assert.equal(await page.locator('[data-handout-slide]').count(), 0)
    await go('handout')
    await page.waitForURL(url => url.searchParams.get('print') === 'true')
    await page.locator('[data-handout-slide="5"] .theorem-number').waitFor()
    await go('2')
    await page.locator('.slidev-page-2 .theorem-number').waitFor()
    assert.equal(await page.locator('#scholarly-handout').count(), 0)
    assert.equal(await page.locator('html.scholarly-handout-mode').count(), 0)
    assert.equal(await page.locator('.slidev-page-2 .beamer-footer-page-current').textContent(), '1')
    assert.doesNotMatch(await page.locator('.slidev-page-2').textContent(), /PUBLIC_NOTES_END|Supplementary explanation/)
    assert.equal(await page.locator('.slidev-page-2 .theorem-number').textContent(), '1.1')
    if (chinese) {
      await page.goto(`${base}?print=true#handout`)
      await page.waitForURL(url => url.hash === '#/1')
      assert.equal(await page.locator('#scholarly-handout').count(), 0, 'handout must inherit the native print password guard')
    }
    assert.deepEqual(errors, [])
    await page.close()
    await server.close()
    server = undefined
    for (const audience of ['student', 'teacher']) {
      const result = await exportHandout(entry, { audience, speakerNotes: audience === 'teacher', paper: chinese ? 'letter' : 'a4', output: path.join(output, `${variant}-${audience}.pdf`) })
      assert.equal(result.slides, 6)
      const pdf = await PDFDocument.load(await readFile(result.output))
      assert.equal(Math.round(pdf.getPage(0).getWidth()), chinese ? 612 : 595)
      assert.ok(pdf.getPageCount() > 6, 'long public and teacher notes must continue onto extra pages')
    }
    for (const perPage of [2, 4, 6]) {
      const compact = await exportHandout(entry, { layout: 'compact', perPage, paper: chinese ? 'letter' : 'a4', output: path.join(output, `${variant}-compact-${perPage}.pdf`) })
      assert.equal((await PDFDocument.load(await readFile(compact.output))).getPageCount(), Math.ceil(6 / perPage), `${perPage} slides per compact sheet`)
    }
    assert.equal(await readFile(entry, 'utf8'), deck, 'export must preserve source Markdown')
    const previousEdition = process.env.SCHOLARLY_NOTES_EDITION
    await assert.rejects(exportHandout(entry, { range: '4' }), /No handout slides/)
    assert.equal(process.env.SCHOLARLY_NOTES_EDITION, previousEdition)
    console.log(`${variant}: student privacy, teacher continuation, compact layout, ranges, exclusions, overlays, appendix numbering, navigation and PDF passed.`)
  }
} finally {
  await browser?.close()
  await server?.close()
  await rm(entry, { force: true })
}
