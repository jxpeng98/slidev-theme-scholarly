import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vitepress'
import { chromium } from 'playwright-chromium'

const root = fileURLToPath(new URL('../', import.meta.url))
const artifacts = path.join(root, 'artifacts')
await mkdir(artifacts, { recursive: true })
const fixture = await mkdtemp(path.join(artifacts, 'notes-check-'))
let server, browser
function command(args) {
  const result = spawnSync(process.execPath, ['cli/scholarly.mjs', 'notes', ...args], { cwd: root, encoding: 'utf8' })
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`)
}
try {
  await mkdir(path.join(fixture, '.vitepress/theme'), { recursive: true })
  await mkdir(path.join(fixture, 'chapters'))
  await writeFile(path.join(fixture, '.vitepress/config.mts'), `import { defineNotesConfig } from ${JSON.stringify(path.join(root, 'notes/config.mjs'))};
export default defineNotesConfig({title:'Independent notes',lang:'en',base:'/course/',bibFile:${JSON.stringify(path.join(root, 'examples/course/references.bib'))}})`)
  await writeFile(path.join(fixture, '.vitepress/theme/index.ts'), `export { default } from ${JSON.stringify(path.join(root, 'notes/theme/index.ts'))}`)
  const source = '---\ntitle: Independent notes\nauthor: Test course\n---\n\nAn independent reading document.\n\n[[toc]]\n\n<!--@include: ./chapters/one.md-->\n\n## References {#references}\n\n@hastie2009\n\n[[bibliography]]\n'
  await writeFile(path.join(fixture, 'index.md'), source)
  await writeFile(path.join(fixture, 'chapters/one.md'), '## First chapter {#first}\n\n### Derivation {#derivation}\n\n$$\n\\sum_{i=1}^n(y_i-a)^2=\\sum_{i=1}^n(y_i-\\bar y)^2+n(a-\\bar y)^2 \\tag{1.1}\n$$\n\n'
    + Array.from({ length: 24 }, (_, i) => `Paragraph ${i + 1}: Long notes must continue over paper pages while retaining the complete explanation. The reader can follow the derivation without opening a slide deck.\n\n`).join('')
    + 'END_OF_CHAPTER\n\n[Return to chapter](#first)\n')
  await assert.rejects(access(path.join(fixture, 'slides.md')))
  command(['build', fixture])
  const html = await readFile(path.join(fixture, '.vitepress/dist/index.html'), 'utf8')
  for (const text of ['scholarly-notes', 'Independent notes', 'END_OF_CHAPTER', 'mjx-container', 'Hastie']) assert.ok(html.includes(text), text)
  await assert.rejects(access(path.join(fixture, '.vitepress/dist/chapters/one.html')))
  server = await createServer(fixture, { host: '127.0.0.1', port: 0 })
  await server.listen()
  browser = await chromium.launch()
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/course/`, { waitUntil: 'networkidle' })
  assert.equal(await page.locator('.notes-cover h1').innerText(), 'Independent notes')
  assert.ok(await page.locator('mjx-container svg').count() > 0)
  assert.equal(await page.locator('.slidev-layout').count(), 0)
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.waitForFunction(expected => document.querySelector('.notes-sidebar details').open === expected, width > 800)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `overflow at ${width}`)
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.locator('.notes-sidebar a[href="#derivation"]').click()
  assert.equal(new URL(page.url()).hash, '#derivation')
  assert.ok(await page.locator('#derivation').evaluate(el => el.getBoundingClientRect().top < innerHeight))
  await page.evaluate(() => { window.print = () => { window.__printed = true } })
  await page.getByRole('button', { name: 'Print / Save PDF' }).click()
  assert.equal(await page.evaluate(() => window.__printed), true)
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/course/`, { waitUntil: 'networkidle' })
  await page.keyboard.press('Tab')
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Skip to content')
  assert.deepEqual(errors, [])
  const output = path.join(fixture, 'book.pdf')
  command(['export', fixture, '--output', output, '--paper', 'letter'])
  const pdf = await readFile(output)
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-')
  assert.ok(pdf.length > 10000)
  assert.equal(await readFile(path.join(fixture, 'index.md'), 'utf8'), source)
  // A failed render must never replace the last successful PDF.
  await writeFile(path.join(fixture, 'index.md'), `${source}\n![missing](./missing-image.png)\n`)
  const failed = spawnSync(process.execPath, ['cli/scholarly.mjs', 'notes', 'export', fixture, '--output', output], { cwd: root, encoding: 'utf8' })
  assert.notEqual(failed.status, 0)
  assert.deepEqual(await readFile(output), pdf)
  console.log('Independent Notes build, include order, math, citations, custom base, navigation, responsive width, keyboard access, PDF and failed-export protection passed.')
} finally {
  await browser?.close()
  await server?.close()
  await rm(fixture, { recursive: true, force: true })
}
