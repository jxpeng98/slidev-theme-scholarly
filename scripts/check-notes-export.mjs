import assert from 'node:assert/strict'
import { execFile, spawn } from 'node:child_process'
import { promisify } from 'node:util'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { createRequire } from 'node:module'
import { mkdir, mkdtemp, readFile, readdir, writeFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright-chromium'
import { preview } from 'vite'
import { renderNotesPDF } from '../cli/notes-pdf.mjs'

const root = process.cwd()
const fixture = await mkdtemp(path.join(root, 'examples/.notes-export-check-'))
const artifacts = path.join(root, 'artifacts/academic-notes')
await mkdir(artifacts, { recursive: true })
let server, browser, dev
const source = `---
theme: ../..
layout: default
title: Notes regression
lang: en
routerMode: hash
fonts:
  provider: none
notes:
  id: shared
  section: First section
---
# Shared source

Shared content remains readable.

Shared footnote.[^visible]

[^visible]: SLIDE_FOOTNOTE_MARKER

<Notes>

Expanded public explanation.

Reading footnote.[^extra]

[^extra]: READING_FOOTNOTE_MARKER

</Notes>

<Notes audience="teacher">

PRIVATE_SOLUTION_MARKER

Answer footnote.[^key]

[^key]: PRIVATE_FOOTNOTE_MARKER

</Notes>

<Notes audience="student">STUDENT_READING_MARKER</Notes>

<!--
PRIVATE_PRESENTER_MARKER <sup class="footnote-ref"><a href="#fn1" id="fnref1">1</a></sup>

<section class="footnotes"><ol><li id="fn1" class="footnote-item">PRIVATE_PRESENTER_FOOTNOTE <a href="#fnref1" class="footnote-backref">↩</a></li></ol></section>
-->

---
layout: quote
notes:
  id: fallback
---
# Preserved layout

A quotation retains its original presentation layout.[^quote] Repeated citation.[^quote]

[^quote]: QUOTATION_FOOTNOTE_MARKER

<HandoutNotes>

Expanded fallback explanation.

</HandoutNotes>

---
notes: false
---
# OMITTED_NOTES_UNIT
`
const entry = path.join(fixture, 'slides.md')
await writeFile(entry, source)
async function command(args, label, success = true, cwd = root) {
  const child = spawn(process.execPath, [path.join(root, 'cli/scholarly.mjs'), 'notes', ...args], { cwd })
  let log = ''
  child.stdout.on('data', value => { log += value })
  child.stderr.on('data', value => { log += value })
  const [code] = await once(child, 'exit')
  await writeFile(path.join(artifacts, `${label}.log`), log)
  assert.equal(code === 0, success, `${label}: ${log.slice(-2500)}`)
  return log
}
async function checkFootnoteLinks(page) {
  const links = await page.locator('.footnote-ref a,.footnote-backref').evaluateAll(anchors => anchors.map(anchor => {
    const url = new URL(anchor.href)
    const id = decodeURIComponent(url.hash.split('#').at(-1))
    const targets = document.querySelectorAll('#' + CSS.escape(id))
    const target = targets[0]
    return { href: anchor.getAttribute('href'), valid: url.pathname === location.pathname && targets.length === 1
      && target.closest('.notes-source') === anchor.closest('.notes-source')
      && target.closest('.notes-speaker') === anchor.closest('.notes-speaker') }
  }))
  assert.ok(links.length >= 4, 'expected multiple footnote calls and backlinks')
  assert.deepEqual(links.filter(link => !link.valid), [])
}
async function clickRepeatedFootnote(page) {
  const source = page.locator('[data-source-slide="2"]')
  const call = source.locator('.footnote-ref a').last()
  await call.click()
  const note = source.locator('.footnote-item').first()
  assert.equal(decodeURIComponent(new URL(page.url()).hash.split('#').at(-1)), await note.getAttribute('id'))
  await note.locator('.footnote-backref').last().click()
  const callId = await call.evaluate(el => el.closest('[id]').id)
  assert.equal(decodeURIComponent(new URL(page.url()).hash.split('#').at(-1)), callId)
}
try {
  const components = path.join(fixture, 'components')
  await mkdir(components)
  await writeFile(path.join(components, 'Notes.vue'), '<template><section class="local-notes"><slot /></section></template>')
  await writeFile(entry, `---
theme: ../..
layout: default
fonts:
  provider: none
---
# Custom Notes

<Notes>

<Theorem id="custom">CUSTOM_COMPONENT_CONTENT</Theorem>

</Notes>

<ScholarlyRef target="custom" />

<HandoutNotes>READING_ONLY_CONTENT</HandoutNotes>
`)
  const customSite = path.join(fixture, 'custom-site')
  const build = await promisify(execFile)(process.execPath, [
    path.join(root, 'node_modules/@slidev/cli/bin/slidev.mjs'), 'build', entry, '--out', customSite,
  ])
  assert.equal((build.stderr.match(/Use <HandoutNotes> for lecture notes/g) || []).length, 1)
  browser = await chromium.launch()
  server = await preview({ configFile: false, root, build: { outDir: customSite }, preview: { host: '127.0.0.1', port: 0 } })
  const custom = await browser.newPage()
  await custom.goto(`http://127.0.0.1:${server.httpServer.address().port}/1`)
  await custom.locator('.slidev-page-1 .local-notes').getByText('CUSTOM_COMPONENT_CONTENT').waitFor()
  assert.equal(await custom.locator('.slidev-page-1 .scholarly-ref').innerText(), 'Theorem 1')
  assert.doesNotMatch(await custom.locator('.slidev-page-1').innerText(), /READING_ONLY_CONTENT/)
  await custom.close()
  await new Promise(resolve => server.httpServer.close(resolve))
  server = undefined
  await rm(components, { recursive: true })
  await writeFile(entry, source)
  const site = path.join(fixture, 'site')
  await mkdir(site)
  const sentinel = path.join(site, '.keep')
  await writeFile(sentinel, 'unmanaged content')
  assert.match(await command(['build', entry, '--output', site], 'unmanaged-output', false), /unmanaged directory/)
  assert.equal(await readFile(sentinel, 'utf8'), 'unmanaged content')
  await rm(sentinel)
  await command(['build', entry, '--base', '/course/', '--output', site], 'edge-build')
  server = await preview({ configFile: false, root, base: '/course/', build: { outDir: site }, preview: { host: '127.0.0.1', port: 0 } })
  const port = server.httpServer.address().port
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } })
  const resourceErrors = []
  page.on('requestfailed', request => resourceErrors.push(request.url()))
  await page.goto(`http://127.0.0.1:${port}/course/notes/index.html`)
  await checkFootnoteLinks(page)
  assert.equal(await page.locator('.notes-toolbar > a').innerText(), '← Back to slides')
  assert.equal(await page.locator('.scholarly-notes').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(250, 248, 245)')
  assert.match(await page.locator('[data-source-slide="1"] [data-notes-audience="all"]').innerText(), /Expanded public explanation/)
  const firstChapterTitle = await page.title()
  assert.equal(await page.locator('.notes-cover').count(), 1)
  assert.equal(await page.locator('.notes-outline a[aria-current="page"]').count(), 1)
  assert.equal((await readdir(site, { recursive: true })).some(name => name.endsWith('_redirects')), false)
  assert.match(await readFile(path.join(site, 'index.html'), 'utf8'), /<html lang="en">.*<a href="notes\/">Lecture notes<\/a>/)
  await page.goto(`http://127.0.0.1:${port}/course/notes/section-2.html#fallback`)
  await page.locator('[data-notes-ready="true"]').waitFor()
  await checkFootnoteLinks(page)
  assert.notEqual(await page.title(), firstChapterTitle, 'each chapter has its own browser title')
  assert.equal(await page.locator('.notes-cover').count(), 0, 'later chapters do not repeat the cover')
  assert.match(await page.locator('.notes-outline a[aria-current="page"]').getAttribute('href'), /^section-2\.html#/)
  assert.equal(await page.locator('.notes-unit').count(), 1)
  assert.equal(await page.locator('[data-source-slide="2"]').getAttribute('data-notes-render'), 'slide')
  assert.match(await page.locator('#handout-notes-2').innerText(), /Expanded fallback/)
  assert.doesNotMatch(await page.locator('main').innerText(), /PRIVATE_|OMITTED_NOTES_UNIT/)
  for (const name of await readdir(path.join(site, 'slides/assets'), { recursive: true })) {
    if (name.endsWith('.js')) assert.doesNotMatch(await readFile(path.join(site, 'slides/assets', name), 'utf8'), /PRIVATE_SOLUTION_MARKER|PRIVATE_PRESENTER_MARKER|Expanded public explanation|Expanded fallback explanation/)
  }
  await page.waitForFunction(() => {
    const target = document.getElementById('fallback')
    return target.getBoundingClientRect().top <= parseFloat(getComputedStyle(target).scrollMarginTop) + 2
  })
  await page.locator('#fallback .notes-unit-heading > a').click()
  await page.waitForURL(`http://127.0.0.1:${port}/course/slides/#/2`)
  await page.locator('.slidev-page-2 footer a.beamer-nav-button').click()
  await page.locator('[data-notes-ready="true"]').waitFor()
  assert.match(page.url(), /notes\/section-2\.html#fallback$/)
  assert.equal(await page.locator('script[src]').count(), 0)
  assert.equal((await readdir(path.join(site, 'notes'), { recursive: true })).filter(name => /\.[cm]?js$/.test(name)).length, 0)
  assert.equal((await readdir(path.join(site, 'slides/assets'))).some(name => /ScholarlyNotes|ScholarlyHandout/.test(name)), false)
  assert.deepEqual(resourceErrors, [])
  const pdfPath = path.join(fixture, 'letter.pdf')
  await command(['export', entry, '--base', '/course/', '--paper', 'letter', '--output', pdfPath], 'edge-letter')
  const originalPDF = await readFile(pdfPath)
  const teacherPDF = path.join(fixture, 'private/notes-teacher.pdf')
  await command(['export', entry, '--audience', 'teacher'], 'teacher-default-pdf', true, fixture)
  const plainTeacher = await readFile(teacherPDF)
  await command(['export', entry, '--audience', 'teacher', '--speaker-notes'], 'speaker-default-pdf', true, fixture)
  assert.deepEqual(await readFile(teacherPDF), plainTeacher)
  for (const speaker of [false, true]) {
    const filename = speaker ? path.join(fixture, 'private/notes-teacher-speaker-notes.pdf') : teacherPDF
    const { stdout } = await promisify(execFile)('pdftotext', ['-layout', filename, '-'])
    const label = 'Lecture notes · Teacher edition' + (speaker ? ' · With presenter notes' : '')
    const pages = stdout.trimEnd().split('\f')
    assert.ok(pages[0].includes(label))
    assert.equal(pages[0].split(label).length - 1, 2, 'cover and first footer identify the edition')
    for (const page of pages) assert.ok(page.trimEnd().split('\n').at(-1).includes(label))
    assert.equal(stdout.includes('With presenter notes'), speaker)
    assert.equal(stdout.includes('PRIVATE_PRESENTER_MARKER'), speaker)
  }
  const require = createRequire(import.meta.url)
  const { PDFDocument } = createRequire(require.resolve('@slidev/cli/bin/slidev.mjs'))('pdf-lib')
  const pdf = await PDFDocument.load(originalPDF)
  assert.ok(Math.abs(pdf.getPage(0).getWidth() - 612) < 1)
  assert.ok(Math.abs(pdf.getPage(0).getHeight() - 792) < 1)
  assert.equal(await readFile(entry, 'utf8'), source)
  await writeFile(entry, source.replace('Shared content remains readable.', '![missing asset](/missing-notes-image.png)'))
  const missingLog = await command(['export', entry, '--output', pdfPath], 'edge-missing-image', false)
  assert.match(missingLog, /failed|decode|404/i)
  assert.deepEqual(await readFile(pdfPath), originalPDF)
  await writeFile(entry, source.replace('Shared content remains readable.', '<p style="width:1600px">Overflow must prevent publication.</p>'))
  const overflowLog = await command(['export', entry, '--output', pdfPath], 'edge-overflow', false)
  assert.match(overflowLog, /printable width[\s\S]*Slide 1/)
  assert.deepEqual(await readFile(pdfPath), originalPDF)
  await writeFile(entry, source)
  const managed = await readFile(path.join(site, 'index.html'))
  await writeFile(entry, source + '\n<Notes audience="teacher">Unclosed block')
  await command(['build', entry, '--output', site], 'edge-build-preserve', false)
  assert.deepEqual(await readFile(path.join(site, 'index.html')), managed)
  await writeFile(entry, source)
  // The actual authoring command must expose the route without enabling Slidev's print feature.
  const probe = createServer()
  await new Promise(resolve => probe.listen(0, '127.0.0.1', resolve))
  const devPort = probe.address().port
  await new Promise(resolve => probe.close(resolve))
  // Vite preview sets NODE_ENV=production in this test process. A real dev invocation
  // starts in development; do not leak the preview harness's environment into it.
  dev = spawn(process.execPath, ['cli/scholarly.mjs', 'notes', 'dev', entry, '--audience', 'teacher', '--port', String(devPort)], {
    cwd: root, detached: true, env: { ...process.env, NODE_ENV: 'development' },
  })
  let devLog = ''
  dev.stdout.on('data', value => { devLog += value })
  dev.stderr.on('data', value => { devLog += value })
  const deadline = Date.now() + 30000
  await page.close()
  const devPage = await browser.newPage()
  devPage.on('pageerror', error => { devLog += '\n' + error.stack })
  try {
    // Wait for the advertised localhost URL; Vite may bind only its IPv6 address.
    while (!await fetch(`http://localhost:${devPort}/`).then(response => response.ok).catch(() => false)) {
      assert.ok(Date.now() < deadline && dev.exitCode == null, devLog)
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    await devPage.goto(`http://localhost:${devPort}/?print=true#/lecture-notes`, { waitUntil: 'networkidle' })
    await devPage.locator('[data-notes-ready="true"]').waitFor()
    assert.match(await devPage.locator('main').innerText(), /PRIVATE_SOLUTION_MARKER/)
    assert.match(await devPage.locator('main').innerText(), /PRIVATE_FOOTNOTE_MARKER/)
    assert.doesNotMatch(await devPage.locator('main').innerText(), /PRIVATE_PRESENTER_MARKER/)
    await devPage.locator('[data-notes-ready="true"]').waitFor()
    await checkFootnoteLinks(devPage)
    await clickRepeatedFootnote(devPage)
    await writeFile(entry, source.replace('Shared content remains readable.', 'UPDATED_SHARED_CONTENT'))
    await devPage.getByText('UPDATED_SHARED_CONTENT', { exact: true }).waitFor()
    await devPage.locator('[data-notes-ready="true"]').waitFor()
    await checkFootnoteLinks(devPage)
    await clickRepeatedFootnote(devPage)
    await devPage.goto(`http://localhost:${devPort}/#/1`)
    await devPage.locator('#slide-content .slidev-page-1 .footnote-item').filter({ hasText: 'SLIDE_FOOTNOTE_MARKER' }).waitFor()
    const teacherLink = devPage.locator('#slide-content .slidev-page-1 footer a.beamer-nav-button')
    const teacherUrl = new URL(await teacherLink.getAttribute('href'), devPage.url())
    assert.equal(teacherUrl.searchParams.get('audience'), 'teacher')
    const slideText = await devPage.locator('#slide-content .slidev-page-1').innerText()
    assert.match(slideText, /SLIDE_FOOTNOTE_MARKER/)
    assert.doesNotMatch(slideText, /Expanded public explanation|READING_FOOTNOTE_MARKER|PRIVATE_/)
    // The theme's <Notes> is a content component, never Slidev's native /notes page.
    await devPage.goto(`http://localhost:${devPort}/#/notes`)
    await devPage.locator('.slidev-note').filter({ hasText: 'PRIVATE_PRESENTER_MARKER' }).waitFor()
    assert.doesNotMatch(await devPage.locator('.slidev-note').innerText(), /Expanded public explanation|PRIVATE_SOLUTION_MARKER/)
    await devPage.goto(`http://localhost:${devPort}/#/presenter/1`)
    await devPage.locator('.slidev-note').filter({ hasText: 'PRIVATE_PRESENTER_MARKER' }).first().waitFor()
    await devPage.goto(`http://localhost:${devPort}/#/notes-edit`)
    const editor = devPage.locator('textarea')
    const originalNotes = await editor.inputValue()
    assert.match(originalNotes, /PRIVATE_PRESENTER_MARKER/)
    assert.doesNotMatch(originalNotes, /PRIVATE_SOLUTION_MARKER|STUDENT_READING_MARKER/)
    await editor.fill(originalNotes.replace('PRIVATE_PRESENTER_MARKER', 'NATIVE_EDIT_MARKER'))
    const saveDeadline = Date.now() + 10000
    while (!(await readFile(entry, 'utf8')).includes('NATIVE_EDIT_MARKER')) {
      assert.ok(Date.now() < saveDeadline, 'The native editor did not save the presenter note')
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    const saved = await readFile(entry, 'utf8')
    assert.match(saved, /STUDENT_READING_MARKER/, 'Native edit must preserve the other reading edition')
    assert.match(saved, /PRIVATE_SOLUTION_MARKER/)
    await writeFile(entry, source)
    await devPage.goto(`http://localhost:${devPort}/?print=true&speakerNotes=true#/lecture-notes`)
    await devPage.locator('[data-notes-ready="true"]').waitFor()
    await checkFootnoteLinks(devPage)
    assert.match(await devPage.locator('.notes-speaker').innerText(), /PRIVATE_PRESENTER_MARKER/)
    assert.match(await devPage.locator('.notes-reading-body').innerText(), /Expanded public explanation[\s\S]*PRIVATE_SOLUTION_MARKER/)

    const unified = source
      .replace('lang: en', 'lang: en\nthemeConfig:\n  presentationControls: true')
      .replace('notes:\n  id: shared\n  section: First section', 'section: First section\nsubsection: Starting points\nnotes:\n  id: shared:unit')
      .replace('layout: quote\nnotes:', 'layout: quote\nsubsection: Worked example\nnotes:')
      .replace('notes: false', 'layout: section\nsection: Second section\nnotes: false')
      + `\n---\nlayout: default\nsubsection: Continuation\nnotes:\n  id: inherited\n---\n# Inherited content\n\nThis page inherits the omitted chapter boundary.\n\n---\nlayout: section\nappendix: true\nnotes: false\n---\n# First section\n\n---\nlayout: default\nsubsection: Appendix detail\nnotes:\n  id: appendix-detail\n---\n# Extended content\n\nThe appendix reuses a chapter title without merging it into the main text.\n`
    await writeFile(entry, unified)
    await devPage.locator('#appendix-detail .notes-reading-body').waitFor()
    assert.deepEqual(await devPage.locator('.notes-section > h2 .notes-section-number').allTextContents(), ['1', '2', 'A'])
    assert.deepEqual(await devPage.locator('.notes-subsection-heading .notes-section-number').allTextContents(), ['1.1', '1.2', '2.1', 'A.1'])
    await writeFile(entry, unified.replace('section: First section', 'section: Renamed chapter'))
    await devPage.locator('.notes-section > h2').filter({ hasText: 'Renamed chapter' }).waitFor()
    await writeFile(entry, unified)
    await devPage.locator('.notes-section > h2').filter({ hasText: 'First section' }).first().waitFor()

    const unifiedSite = path.join(fixture, 'unified-site')
    await command(['build', entry, '--audience', 'teacher', '--base', '/course/', '--output', unifiedSite], 'unified-build')
    await new Promise(resolve => server.httpServer.close(resolve))
    server = await preview({ configFile: false, root, base: '/course/', build: { outDir: unifiedSite }, preview: { host: '127.0.0.1', port: 0 } })
    for (const name of await readdir(path.join(unifiedSite, 'slides/assets'))) {
      if (name.endsWith('.js')) assert.doesNotMatch(await readFile(path.join(unifiedSite, 'slides/assets', name), 'utf8'), /PRIVATE_PRESENTER_MARKER/)
    }
    const origin = `http://127.0.0.1:${server.httpServer.address().port}/course/`
    const unifiedContext = await browser.newContext({ viewport: { width: 1200, height: 900 } })
    const unifiedPage = await unifiedContext.newPage()
    try {
      await unifiedPage.goto(`${origin}notes/print.html`)
      await checkFootnoteLinks(unifiedPage)
      assert.deepEqual(await unifiedPage.locator('.notes-unit').evaluateAll(els => els.map(el => el.id)), ['shared:unit', 'fallback', 'inherited', 'appendix-detail'])
      assert.equal(await unifiedPage.locator('.notes-outline a').count(), 7)
      assert.match(await unifiedPage.locator('main').innerText(), /PRIVATE_SOLUTION_MARKER/)
      assert.match((await unifiedPage.locator('[data-notes-label="Teacher only"]').allInnerTexts()).join('\n'), /PRIVATE_SOLUTION_MARKER/)
      assert.doesNotMatch(await unifiedPage.locator('main').innerText(), /PRIVATE_PRESENTER_MARKER|OMITTED_NOTES_UNIT/)
      await unifiedPage.goto(`${origin}notes/index.html`)
      const links = await unifiedPage.locator('.notes-outline a').evaluateAll(els => els.map(el => el.href))
      for (const href of links) {
        await unifiedPage.goto(href)
        const id = decodeURIComponent(new URL(href).hash.slice(1))
        assert.equal(await unifiedPage.locator(`[id="${id}"]`).count(), 1)
      }
      await unifiedPage.goto(`${origin}notes/section-3.html#appendix-detail`)
      await unifiedPage.locator('#appendix-detail .notes-unit-heading > a').click()
      await unifiedPage.waitForURL(`${origin}slides/#/6`)
      await unifiedPage.locator('.scholarly-presentation-bar').getByRole('link', { name: 'Lecture notes', exact: true }).click()
      assert.match(unifiedPage.url(), /notes\/section-3\.html#appendix-detail$/)
      await unifiedPage.goto(`${origin}notes/index.html#fallback`)
      await unifiedPage.locator('#fallback .notes-unit-heading > a').click()
      await unifiedPage.waitForURL(`${origin}slides/#/2`)
      await unifiedPage.locator('.scholarly-presentation-bar').getByRole('link', { name: 'Lecture notes', exact: true }).click()
      assert.match(unifiedPage.url(), /notes\/index\.html#fallback$/)
      await unifiedPage.goto(`${origin}notes/print.html`)
      const result = await renderNotesPDF(unifiedPage)
      assert.equal(result.toc.length, 7, 'PDF includes chapters and subchapters with real page targets')
      assert.ok(result.toc.every(item => item.page >= 1 && item.page <= result.pages))
      assert.equal(result.footnotes, 3, 'teacher edition includes the authored solution footnote')
      const pdfFile = path.join(artifacts, 'unified-structure.pdf')
      await writeFile(pdfFile, result.pdf)
      const { stdout } = await promisify(execFile)('pdftotext', ['-layout', pdfFile, '-'])
      const startingPoints = result.toc.find(item => item.title.includes('Starting points'))
      assert.match(stdout, new RegExp(`Starting points[^\\S\\n]+${startingPoints.page}\\b`), 'PDF contents print the page number for a colon-containing target')
      await writeFile(path.join(artifacts, 'unified-structure.json'), JSON.stringify(result, (key, value) => key === 'pdf' ? undefined : value, 2))
      await unifiedPage.screenshot({ path: path.join(artifacts, 'unified-structure.png'), fullPage: true })
      assert.equal(await readFile(entry, 'utf8'), unified)
    } finally { await unifiedContext.close() }
    const presenterBuild = ['build', entry, '--audience', 'teacher', '--speaker-notes', '--base', '/course/', '--output', unifiedSite]
    assert.match(await command(presenterBuild, 'edition-guard', false), /Refusing to replace the teacher edition/)
    await rm(unifiedSite, { recursive: true })
    await command(presenterBuild, 'teacher-with-presenter-notes')
    const teacherPage = await browser.newPage()
    await teacherPage.goto(`${origin}notes/print.html`)
    assert.match(await teacherPage.locator('.notes-speaker .footnote-item').innerText(), /PRIVATE_PRESENTER_FOOTNOTE/)
    await checkFootnoteLinks(teacherPage)
    await teacherPage.close()

  } finally {
    await writeFile(path.join(artifacts, 'edge-dev.log'), devLog)
    await writeFile(path.join(artifacts, 'edge-dev.html'), await devPage.content())
  }
  await writeFile(entry, source)
  console.log('Passed: Notes/HandoutNotes aliases; student asset filtering; native presenter comments and /notes coexistence; hash/base routes; original-layout fallback; reciprocal links; Letter PDF; unchanged source; output preservation; real teacher dev preview and HMR; shared chapter/subchapter/appendix structure; paginated hierarchical contents.')
  await writeFile(path.join(artifacts, 'export-checks.txt'), 'Passed: Notes/HandoutNotes aliases, student asset filtering, native presenter comments and /notes coexistence, hash/base routes, fallback layout, omission, reciprocal links, Letter PDF, unchanged source, missing-image and overflow protection, prior-site protection, teacher authoring preview and HMR.\n')
} finally {
  if (dev?.pid) { try { process.kill(-dev.pid, 'SIGTERM') } catch {} }
  await browser?.close()
  if (server) await new Promise(resolve => server.httpServer.close(resolve))
  await rm(fixture, { recursive: true, force: true })
}
