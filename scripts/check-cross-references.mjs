import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { preview } from 'vite'
import { chromium } from 'playwright-chromium'
import { createServer, resolveOptions, parser } from '@slidev/cli'

const root = path.resolve(import.meta.dirname, '..')
const output = process.env.SCHOLARLY_REFERENCES_CHECK_OUT || path.join(tmpdir(), 'scholarly-cross-references')
const entry = path.join(root, 'examples', `.references-check-${randomUUID()}.md`)
const source = await readFile(path.join(root, 'examples/example-cross-references.md'), 'utf8')
const extra = `
---
layout: default
---
# Compatibility

<Theorem number="A.1" id="manual">Manual</Theorem>
<Theorem :autoNumber="false">Unnumbered</Theorem>
<Theorem id="next">Next</Theorem>

<ScholarlyRef target="manual" /> <ScholarlyRef target="next" />
<ScholarlyRef target="missing" />

---
layout: default
---
# Duplicate target

<Theorem id="duplicate">First</Theorem>
<Theorem id="duplicate">Second</Theorem>
<ScholarlyRef target="duplicate" />

---
layout: end
---
`
await mkdir(output, { recursive: true })
let browser, server
const results = []
try {
  browser = await chromium.launch({ headless: true })
  for (const scope of ['document', 'section']) {
    const chinese = scope === 'section'
    const deck = (source + extra).replace('title: Numbering and cross references', chinese ? 'title: Numbering and cross references' : "title: Numbering and cross references\ntheoremNumberFormat: '[{number}]'").replace('numbering: section', `numbering: ${scope}`).replace('lang: en\n', chinese ? 'lang: zh-CN\n' : '').replace('aspectRatio: 16/9', `aspectRatio: ${chinese ? '4/3' : '16/9'}`)
    await writeFile(entry, deck)
    server = await createServer(await resolveOptions({ entry }, 'export'), { server: { port: 0 }, clearScreen: false })
    await server.listen()
    const base = `http://localhost:${server.httpServer.address().port}`
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 } })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.addInitScript(() => localStorage.setItem('slidev-wake-lock', 'false'))
    // Cold slide compilation must not lose the pending reference highlight or return action.
    await page.route(/(?:__slidev_6\.md|\/@slidev\/slides\/6\/md)(?:\?|$)/, async route => {
      await new Promise(resolve => setTimeout(resolve, 900))
      await route.continue()
    })
    const refs = chinese ? ['定理 1.1', '公式 (1.1)', '表 2.1', '图 2.1'] : ['Theorem [1]', 'Equation (1)', 'Table 1', 'Figure 1']
    await page.goto(`${base}/1`)
    const links = page.locator('.slidev-page-1 .scholarly-ref')
    await links.first().waitFor()
    assert.deepEqual(await links.allTextContents(), refs, `${scope}: forward references`)
    for (const [index, targetPage] of [3, 4, 6, 7].entries()) {
      await links.nth(index).click()
      await page.waitForURL(url => url.pathname === `/${targetPage}`)
      await page.locator(`.slidev-page-${targetPage} [data-scholarly-anchor-target="true"]`).waitFor()
      await page.locator('.scholarly-anchor-return-popover.is-visible').click()
      await page.waitForURL(url => url.pathname === '/1')
      await page.waitForFunction(index => document.querySelectorAll('.slidev-page-1 .scholarly-ref')[index]?.hasAttribute('data-scholarly-anchor-target'), index)
    }
    await page.goto(`${base}/8`)
    const compatibility = page.locator('.slidev-page-8')
    await compatibility.locator('.theorem-number').first().waitFor()
    assert.deepEqual(await compatibility.locator('.theorem-number').allTextContents(), chinese ? ['A.1', '2.1'] : ['[A.1]', '[2]'])
    assert.equal(await compatibility.locator('.scholarly-ref-unresolved').textContent(), '[missing?]')
    await page.goto(`${base}/9`)
    await page.locator('.slidev-page-9 .scholarly-ref-unresolved').waitFor()
    assert.match(await page.locator('.slidev-page-9 .scholarly-ref-unresolved').getAttribute('title'), /Duplicate/)
    await page.goto(`${base}/print?print=true`)
    await page.locator('#print-container .slidev-page-9 .scholarly-ref-unresolved').waitFor()
    await links.first().waitFor()
    assert.deepEqual(await links.allTextContents(), refs, `${scope}: print forward references`)
    assert.deepEqual(await page.locator('.slidev-page-3 .theorem-number').allTextContents(), chinese ? ['1.1', '1.1'] : ['[1]', '[1]'])
    assert.equal(await page.locator('.slidev-page-4 .equation-reference').textContent(), chinese ? '(1.1)' : '(1)')
    assert.match(await page.locator('.slidev-page-6 .result-table-caption').textContent(), chinese ? /^表 2.1/ : /^Table 1/)
    assert.equal(await page.locator('.slidev-page-7 .caption-label').textContent(), chinese ? '图 2.1:' : 'Figure 1:')
    await page.locator('.slidev-page-1').screenshot({ path: path.join(output, `${scope}-references.png`) })
    await page.locator('.slidev-page-3').screenshot({ path: path.join(output, `${scope}-theorems.png`) })
    assert.equal(await page.locator('.slidev-page-10 .end-title h1').innerText(), chinese ? '谢谢！' : 'Thank You!')
    assert.deepEqual(errors, [])
    results.push({ scope, refs, errors })
    await page.close()
    await server.close()
    server = undefined
    const exported = await promisify(execFile)(process.execPath, [path.join(root, 'node_modules/@slidev/cli/bin/slidev.mjs'), 'export', entry, '--output', path.join(output, `${scope}.pdf`)], { cwd: root })
    await writeFile(path.join(output, `${scope}-export.log`), exported.stdout + exported.stderr)
    assert.equal((await readFile(path.join(output, `${scope}.pdf`))).subarray(0, 5).toString(), '%PDF-')
    if (scope === 'section') {
      // Use the same source reload callback as the Slidev dev CLI.
      const devOptions = await resolveOptions({ entry }, 'dev')
      server = await createServer(devOptions, { server: { port: 0 }, clearScreen: false }, {
        async loadData(loadedSource) {
          const data = await parser.load(devOptions, entry, loadedSource, 'dev')
          return { ...data, themeMeta: devOptions.data.themeMeta, config: parser.resolveConfig(data.headmatter, devOptions.data.themeMeta, entry) }
        },
      })
      await server.listen()
      const live = await browser.newPage()
      await live.addInitScript(() => localStorage.setItem('slidev-wake-lock', 'false'))
      live.on('pageerror', error => errors.push(error.message))
      await live.goto(`http://localhost:${server.httpServer.address().port}/1`)
      await live.locator('.slidev-page-1 .scholarly-ref').first().waitFor()
      await writeFile(entry, deck.replace('<Theorem id="thm:bound"', '<Theorem title="Inserted statement">Source order update</Theorem>\n\n<Theorem id="thm:bound"'))
      await live.waitForFunction(() => document.querySelector('.slidev-page-1 .scholarly-ref')?.textContent === '定理 1.2')
      assert.deepEqual(errors, [])
      await live.close()
      await server.close()
      server = undefined
    }
  }
  const site = path.join(output, 'site')
  await promisify(execFile)(process.execPath, [
    path.join(root, 'node_modules/@slidev/cli/bin/slidev.mjs'),
    'build', path.join(root, 'examples/example-cross-references.md'), '--out', site,
  ], { cwd: root })
  const production = await preview({
    configFile: false,
    build: { outDir: site },
    preview: { host: '127.0.0.1', port: 0 },
  })
  try {
    const base = `http://127.0.0.1:${production.httpServer.address().port}`
    const page = await browser.newPage()
    for (const [id, slide] of [['thm:bound', 3], ['eq:objective', 4], ['tab:results', 6], ['fig:workflow', 7]]) {
      await page.goto(`${base}/1`)
      await page.locator(`.slidev-page-1 a.scholarly-ref[href="#${encodeURIComponent(id)}"]`).click()
      await page.waitForURL(`${base}/${slide}#${id}`, { timeout: 10000 })
      const target = page.locator(`.slidev-page-${slide} [id="${id}"][data-scholarly-anchor-target="true"]`)
      await target.waitFor()
      await page.reload()
      await target.waitFor()
    }
    await page.close()
  } finally {
    await new Promise(resolve => production.httpServer.close(resolve))
  }
  await writeFile(path.join(output, 'results.json'), JSON.stringify(results, null, 2))
  console.log('Cross references passed: document/section numbering, forward links, four production targets and reloads, return navigation, manual/disabled numbering, unresolved IDs and print/PDF in English/Chinese at 16:9/4:3.')
} finally {
  await browser?.close()
  await server?.close()
  await rm(entry, { force: true })
}
