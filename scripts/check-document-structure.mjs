import assert from 'node:assert/strict'
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { chromium } from 'playwright-chromium'
import { createServer, resolveOptions } from '@slidev/cli'

const root = path.resolve(import.meta.dirname, '..')
const output = process.env.SCHOLARLY_STRUCTURE_CHECK_OUT || path.join(tmpdir(), 'scholarly-document-structure')
const entry = path.join(root, 'examples', `.structure-check-${randomUUID()}.md`)
const source = await readFile(path.join(root, 'examples/example-document-structure.md'), 'utf8')
const extra = `
---
layout: toc
heading: Complete outline
includeAppendix: true
---

---
layout: appendix-index
heading: Empty index
items: []
---

---
layout: default
hideInToc: true
countInPagination: false
---
# Excluded slide

---
layout: appendix-index
heading: Manual index
items:
  - title: Main argument
    page: 4
---
`
await mkdir(output, { recursive: true })
let server, browser
try {
  browser = await chromium.launch({ headless: true })
  for (const variant of ['en-wide', 'zh-classic']) {
    const chinese = variant === 'zh-classic'
    const deck = (source + extra).replace('lang: en', `lang: ${chinese ? 'zh' : 'en'}`)
      .replace('aspectRatio: 16/9', `aspectRatio: ${chinese ? '4/3' : '16/9'}`)
      .replace('  outlineToc: true', `  outlineToc: true\n  beamerNav: ${!chinese}\n  contentMode: ${chinese ? 'dark' : 'light'}`)
    await writeFile(entry, deck)
    server = await createServer(await resolveOptions({ entry }, 'export'), { server: { port: 0 }, clearScreen: false })
    await server.listen()
    const base = `http://localhost:${server.httpServer.address().port}`
    const page = await browser.newPage({ viewport: { width: 1280, height: 960 } })
    await page.addInitScript(() => localStorage.setItem('slidev-wake-lock', 'false'))
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const go = async no => {
      await page.goto(`${base}/${no}`)
      const slide = page.locator(`.slidev-page-${no} .slidev-layout`)
      await slide.waitFor()
      return slide
    }
    let slide = await go(2)
    assert.deepEqual((await slide.locator('.toc-number').allTextContents()).map(s => s.trim()), ['1', '1.1', '1.2', '2'])
    assert.deepEqual((await slide.locator('.toc-section-title').allTextContents()).map(s => s.trim()), ['Foundations', 'Assumptions', 'Derivation', 'Results'])
    await slide.locator('.toc-link').nth(1).focus()
    await page.keyboard.press('Enter')
    await page.waitForURL(url => url.pathname === '/4')
    slide = page.locator('.slidev-page-4 .slidev-layout')
    await slide.locator('.theorem-number').waitFor()
    assert.equal(await slide.locator('.beamer-footer-page-current').textContent(), '1')
    assert.equal(await slide.locator('.beamer-footer-page-total').textContent(), '3')
    assert.equal(await page.locator('.scholarly-presentation-bar').count(), 0)
    assert.equal(await page.locator('#page-root').evaluate(el => getComputedStyle(el).paddingBottom), '0px')
    assert.equal(await slide.locator('.beamer-footer-nav').isVisible(), !chinese)
    await slide.locator('footer .beamer-nav-button-toc').click()
    const panel = slide.locator('footer .footer-toc-panel')
    await panel.waitFor()
    assert.match(await panel.textContent(), /1.1 Assumptions/)
    assert.match(await panel.textContent(), /A.1 Equality case/)
    assert.doesNotMatch(await panel.textContent(), /Excluded slide/)
    if (!process.env.SCHOLARLY_SKIP_CAPTURE) await page.screenshot({ path: path.join(output, `${variant}-navigation.png`) })
    await panel.locator('button.footer-toc-slide[data-preview-no="10"]').click()
    await page.waitForURL(url => url.pathname === '/10')
    slide = await go(8)
    assert.deepEqual((await slide.locator('.appendix-index-copy h2').allTextContents()).map(s => s.trim()), ['Extended proofs', 'Extra experiments'])
    await slide.locator('a.appendix-index-page').first().focus()
    await page.keyboard.press('Enter')
    await page.waitForURL(url => url.pathname === '/9')
    slide = await go(14)
    assert.equal(await slide.locator('.appendix-index-item').count(), 0)
    assert.equal(await slide.locator('.appendix-index-empty').count(), 1)
    slide = await go(16)
    await slide.locator('a.appendix-index-page').click()
    await page.waitForURL(url => url.pathname === '/4')
    await page.goto(`${base}/print?print=true`)
    await page.locator('.slidev-page-16 .appendix-index-copy h2').waitFor()
    for (const [no, expected] of [[1, null], [2, null], [3, null], [4, ['1', '3']], [5, null], [6, ['2', '3']], [7, ['3', '3']], [8, null], [9, null], [10, ['A1', 'A2']], [11, null], [12, ['A2', 'A2']], [15, null]]) {
      const footer = page.locator(`.slidev-page-${no} footer`)
      if (!expected) assert.equal(await footer.locator('.beamer-footer-page').count(), 0, `page ${no} excluded`)
      else {
        assert.equal(await footer.locator('.beamer-footer-page-current').textContent(), expected[0], `page ${no}`)
        assert.equal(await footer.locator('.beamer-footer-page-total').textContent(), expected[1], `total at ${no}`)
      }
    }
    assert.equal(await page.locator('.slidev-page-4 .theorem-number').textContent(), '1.1')
    assert.equal(await page.locator('.slidev-page-10 .theorem-number').textContent(), 'A.1')
    assert.match(await page.locator('.slidev-page-4 .scholarly-ref').textContent(), /A.1/)
    assert.deepEqual((await page.locator('.slidev-page-13 .toc-number').allTextContents()).map(s => s.trim()), ['1', '1.1', '1.2', '2', 'A', 'A.1', 'B'])
    if (!process.env.SCHOLARLY_SKIP_CAPTURE) for (const no of [2, 8, 10, 13]) await page.locator(`.slidev-page-${no}`).screenshot({ path: path.join(output, `${variant}-${no}.png`) })
    assert.deepEqual(errors, [])
    await page.close()
    await server.close()
    server = undefined
    await writeFile(entry, deck.replace('  outlineToc: true', '  outlineToc: true\n  presentationControls: true'))
    server = await createServer(await resolveOptions({ entry }, 'export'), { server: { port: 0 }, clearScreen: false })
    await server.listen()
    const controls = await browser.newPage()
    await controls.addInitScript(() => localStorage.setItem('slidev-wake-lock', 'false'))
    for (const [no, expected] of [[4, '1 / 3'], [9, ''], [10, 'A1 / A2']]) {
      await controls.goto(`http://localhost:${server.httpServer.address().port}/${no}`)
      const bar = controls.locator('.scholarly-presentation-bar')
      await bar.waitFor()
      assert.deepEqual(await bar.locator('output').allTextContents(), expected ? [expected] : [])
    }
    await controls.close()
    await server.close()
    server = undefined
    const exported = await promisify(execFile)(process.execPath, [path.join(root, 'node_modules/@slidev/cli/bin/slidev.mjs'), 'export', entry, '--output', path.join(output, `${variant}.pdf`)], { cwd: root })
    await writeFile(path.join(output, `${variant}-export.log`), exported.stdout + exported.stderr)
    console.log(`${variant}: hierarchy, keyboard links, appendix index, local print pagination, academic numbering and PDF passed.`)
  }
} finally {
  await browser?.close()
  await server?.close()
  await rm(entry, { force: true })
}
