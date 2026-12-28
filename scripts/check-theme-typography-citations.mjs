import assert from 'node:assert/strict'
import { mkdir, writeFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { chromium } from 'playwright-chromium'
import { createServer, resolveOptions } from '@slidev/cli'

const root = path.resolve(import.meta.dirname, '..')
const output = process.env.SCHOLARLY_TYPOGRAPHY_CHECK_OUT || path.join(tmpdir(), 'scholarly-typography-check')
const entry = path.join(root, 'examples', `.typography-check-${randomUUID()}.md`)
const layouts = ['default', 'compare', 'bullets', 'auto-center', 'figure', 'two-cols', 'image-left', 'image-right']
const source = `---
theme: ..
fonts:
  sans: Arial
  serif: Arial
  mono: monospace
  provider: none
fontsize:
  h1: 38px
  h2: 30px
  h3: 22px
---
# Typography checks
` + layouts.map(layout => `
---
layout: ${layout}
fontsize:
  h1: 44px
  h2: 36px
  h3: 28px
---
# First heading

## Second heading

### Third heading

Body text.
`).join('') + `
---
layout: compare
---
# Global first heading

## Global second heading

### Global third heading

---
layout: default
---
<Cite author="Smith" year="2024" />
<Cite year="2025" />
<Cite author="Jones" />
<Cite :id="0" />
<Cite id="fixed" />
<Cite>First numeric citation</Cite>
<Cite>Second numeric citation</Cite>
`
let server, browser
const failures = [], results = []
try {
  await mkdir(output, { recursive: true })
  await writeFile(entry, source)
  server = await createServer(await resolveOptions({ entry }, 'export'), { server: { port: 0 }, clearScreen: false })
  await server.listen()
  const base = `http://localhost:${server.httpServer.address().port}`
  browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => localStorage.setItem('slidev-wake-lock', 'false'))
  const checkSlide = async (number, layout, expected) => {
    const slide = page.locator(`.slidev-page-${number}`)
    await slide.locator('h3').waitFor({ state: 'attached' })
    const actual = await slide.evaluate(el => ['h1', 'h2', 'h3'].map(tag => getComputedStyle(el.querySelector(tag)).fontSize))
    results.push({ number, layout, expected, actual })
    if (JSON.stringify(actual) !== JSON.stringify(expected)) failures.push(`${layout}: ${actual.join('/')} instead of ${expected.join('/')}`)
  }
  for (const [index, layout] of layouts.entries()) {
    await page.goto(`${base}/${index + 2}`)
    await checkSlide(index + 2, layout, ['44px', '36px', '28px'])
  }
  await page.goto(`${base}/${layouts.length + 2}`)
  await checkSlide(layouts.length + 2, 'compare/global', ['38px', '30px', '22px'])
  const citationPage = layouts.length + 3
  const expectedMarkers = ['(Smith, 2024)', '(2025)', '(Jones)', '[0]', '[fixed]', '[1]', '[2]']
  const checkCitations = async (mode) => {
    const markers = page.locator(`.slidev-page-${citationPage} .cite-marker`)
    await markers.first().waitFor()
    const actual = await markers.allTextContents()
    results.push({ mode, markers: actual })
    if (JSON.stringify(actual) !== JSON.stringify(expectedMarkers)) failures.push(`${mode} citation markers: ${actual.join(', ')}`)
  }
  await page.goto(`${base}/${citationPage}`)
  await checkCitations('slide')
  await page.goto(`${base}/print?print=true`)
  await page.locator('#print-container').waitFor()
  for (const [index, layout] of layouts.entries()) await checkSlide(index + 2, `${layout}/print`, ['44px', '36px', '28px'])
  await checkCitations('print')
  await page.locator('.slidev-page-3').screenshot({ path: path.join(output, 'compare.png') })
  await writeFile(path.join(output, 'results.json'), JSON.stringify({ results, failures, errors }, null, 2))
  assert.deepEqual(errors, [], 'no unhandled browser errors')
  assert.deepEqual(failures, [], 'local/global headings and mixed citation styles must work in slides and print')
  console.log('Typography and citation checks passed: 8 layouts, global fallbacks, mixed markers and print rendering.')
} finally {
  await browser?.close()
  await server?.close()
  await rm(entry, { force: true })
}
