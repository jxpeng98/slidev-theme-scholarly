import assert from 'node:assert/strict'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
import { chromium } from 'playwright-chromium'
import { preview } from 'vite'
import { buildDocumentStructure, getPageNumber, getSlideTitle } from '../../utils/documentStructure.ts'
import { notesSections } from '../../shared/notes.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const output = path.join(root, 'artifacts/unified-course')
const source = await readFile(new URL('./slides.md', import.meta.url), 'utf8')
const require = createRequire(import.meta.url)
const slidevRequire = createRequire(require.resolve('@slidev/cli/package.json'))
const { parse } = await import(pathToFileURL(slidevRequire.resolve('@slidev/parser')).href)
const { PDFDocument, PDFName } = slidevRequire('pdf-lib')
const deck = await parse(source)
const structure = buildDocumentStructure(deck.slides, 'content')
const chapters = notesSections(deck.slides, structure)
const units = chapters.flatMap(chapter => chapter.pages)
assert.equal(deck.slides.length, 18)
assert.deepEqual([structure.mainTotal, structure.appendixTotal, chapters.length, units.length], [9, 2, 4, 11])
assert.ok(deck.slides.every(slide => !slide.frontmatter.notes?.section), 'no repeated Notes chapter configuration')

const checkTeacher = process.argv.includes('--teacher')
const files = ['slides', 'notes', ...(checkTeacher ? ['notes-teacher'] : [])].map(kind => path.join(root, `output/pdf/unified-course-${kind}.pdf`))
const pdfs = await Promise.all(files.map(async file => PDFDocument.load(await readFile(file))))
const text = files.map(file => execFileSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8' }).split('\f').filter(page => page.trim()))
const compact = value => value.replace(/[\s\u200b]/g, '')
assert.equal(pdfs[0].getPageCount(), deck.slides.length)
assert.equal(pdfs[1].getPageCount(), text[1].length)
for (const pages of text.slice(0, 2)) {
  assert.doesNotMatch(pages.join(''), /讲师参考答案|讲师授课提示|\[thm:/)
  assert.match(compact(pages.join('')), /定理1\.1/)
  assert.match(compact(pages.join('')), /定理A\.1/)
}
for (const page of structure.pages) {
  const number = getPageNumber(structure, page.no)
  if (number.current) assert.ok(compact(text[0][page.no - 1]).endsWith(`${number.current}/${number.total}`), `Slides footer ${page.no}`)
}
const outlines = pdfs[0].catalog.lookup(PDFName.of('Outlines'))
assert.ok(outlines, 'native PDF bookmarks are exported')
const bookmarkPages = []
function visitBookmarks(ref) {
  while (ref) {
    const item = pdfs[0].context.lookup(ref)
    const destination = item.lookup(PDFName.of('Dest'))
    if (destination) bookmarkPages.push(pdfs[0].getPages().findIndex(page => page.ref.toString() === destination.get(0).toString()) + 1)
    visitBookmarks(item.get(PDFName.of('First')))
    ref = item.get(PDFName.of('Next'))
  }
}
visitBookmarks(outlines.get(PDFName.of('First')))
assert.ok([3, 4, 6, 7, 8, 10, 11, 12, 13, 16, 17, 18].every(no => bookmarkPages.includes(no)))

function inspectNotes(pdf, pages, edition) {
  assert.equal(pdf.getPageCount(), pages.length)
  assert.doesNotMatch(pages.join(''), /\[thm:/)
  const destinations = pdf.catalog.lookup(PDFName.of('Dests'))
  const toc = chapters.flatMap(chapter => [chapter, ...chapter.subsections]).map(node => {
    const destination = destinations.lookup(PDFName.of(node.id))
    assert.ok(destination, `PDF destination ${node.id}`)
    const page = pdf.getPages().findIndex(page => page.ref.toString() === destination.get(0).toString()) + 1
    const title = `${node.number} ${node.title}`
    const entry = new RegExp(`${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*')}\\s+${page}(?!\\d)`)
    assert.ok(pages[0].split('\n').some(line => entry.test(line)), `${edition} printed contents page: ${title}`)
    return { title, page }
  })
  assert.equal(toc.length, 12)
  for (const id of ['thm:mean', 'thm:decomposition']) assert.ok(destinations.lookup(PDFName.of(id)))
  for (const [index, page] of pages.entries()) assert.ok(compact(page).endsWith(`课程讲义·${edition}${index + 1}`), `${edition} footer ${index + 1}`)
  const mapping = units.map(unit => {
    const match = new RegExp(`幻灯片${unit.no}(?!\\d)`)
    const notesPage = pages.findIndex(page => match.test(compact(page))) + 1
    assert.ok(notesPage, `${edition} source slide label ${unit.no}`)
    assert.ok(compact(pages[notesPage - 1]).includes(compact(getSlideTitle(unit.slide))), 'source label stays with its title')
    assert.equal(pages.filter(page => match.test(compact(page))).length, 1, 'source label appears on exactly one page')
    const number = getPageNumber(structure, unit.no)
    return { id: unit.id, title: getSlideTitle(unit.slide), slidePDFPage: unit.no, slideFooter: `${number.current}/${number.total}`, notesPDFPage: notesPage }
  })
  return { toc, mapping }
}
const { toc, mapping } = inspectNotes(pdfs[1], text[1], '学生版')
let teacher
if (checkTeacher) {
  teacher = { pages: pdfs[2].getPageCount(), ...inspectNotes(pdfs[2], text[2], '讲师版') }
  const privateText = ['讲师参考答案', '平方损失分别为38和50', '绝对损失分别为10和8', '讲师授课提示', '先收集学生的损失比较，再展示答案']
  const teacherText = compact(text[2].join(''))
  const practiceStart = teacherText.indexOf('幻灯片13')
  const practiceEnd = teacherText.indexOf('幻灯片14')
  for (const phrase of privateText) {
    const position = teacherText.indexOf(phrase)
    assert.ok(position > practiceStart && position < practiceEnd, `teacher-only content belongs to slide 13: ${phrase}`)
    assert.ok(!compact(text[1].join('')).includes(phrase), `student PDF excludes ${phrase}`)
  }
  const control = execFileSync('pdftotext', ['-layout', path.join(output, 'teacher-review/student-control.pdf'), '-'], { encoding: 'utf8' })
  assert.equal(control, execFileSync('pdftotext', ['-layout', files[1], '-'], { encoding: 'utf8' }), 'fresh student export after teacher export matches the distributed student PDF')
  let scannedFiles = 0
  const site = path.join(output, 'site')
  for (const name of await readdir(site, { recursive: true })) {
    if (!/\.(?:html?|[cm]?js|map|json)$/i.test(name)) continue
    const contents = compact((await readFile(path.join(site, name), 'utf8')).replace(/\\u([\da-f]{4})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16))))
    for (const phrase of privateText) assert.ok(!contents.includes(phrase), `student site excludes private content: ${name}`)
    scannedFiles += 1
  }
  assert.ok(scannedFiles > 0)
  teacher.studentPrivacy = { checkedPhrases: privateText.length, scannedFiles, freshStudentPDFMatches: true }
}

const server = await preview({ configFile: false, root, build: { outDir: path.join(output, 'site') }, preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('requestfailed', request => errors.push(request.url()))
  const base = `http://127.0.0.1:${server.httpServer.address().port}/`
  await page.goto(`${base}notes/print.html`)
  assert.equal(await page.locator('.notes-unit').count(), units.length)
  assert.equal(await page.locator('.notes-outline a').count(), toc.length)
  assert.equal(await page.locator('.scholarly-ref-unresolved').count(), 0)
  assert.deepEqual(await page.locator('.theorem-number').allTextContents(), ['1.1', 'A.1'])
  assert.doesNotMatch(await page.locator('main').innerText(), /讲师参考答案|讲师授课提示/)
  for (const [index, chapter] of chapters.entries()) {
    const filename = index ? `section-${index + 1}.html` : 'index.html'
    for (const unit of chapter.pages) {
      await page.goto(`${base}notes/${filename}#${unit.id}`)
      await page.locator(`#${unit.id} .notes-unit-heading > a`).click()
      await page.waitForURL(`${base}slides/#/${unit.no}`)
      await page.locator(`#slide-content .slidev-page-${unit.no} .slidev-layout`).waitFor()
      assert.equal(await page.locator('#slide-content .scholarly-ref-unresolved').count(), 0)
      await page.locator(`#slide-content .slidev-page-${unit.no} footer`).getByRole('link', { name: '打开本页阅读讲义', exact: true }).click()
      await page.waitForURL(`${base}notes/${filename}#${unit.id}`)
    }
  }
  await page.goto(`${base}slides/#/2`)
  const links = page.locator('#slide-content .toc-link')
  await links.first().waitFor()
  assert.deepEqual((await page.locator('#slide-content .toc-number').allTextContents()).map(x => x.trim()), ['1', '1.1', '1.2', '2', '2.1', '2.2', '3', '3.1', '3.2'])
  for (const [index, node] of structure.outline.filter(node => !node.appendix).entries()) {
    await page.goto(`${base}slides/#/2`)
    await links.nth(index).click()
    await page.waitForURL(`${base}slides/#/${node.no}`)
  }
  await page.goto(`${base}slides/#/15`)
  await page.locator('#slide-content a.appendix-index-page').click()
  await page.waitForURL(`${base}slides/#/16`)
  for (const [no, number] of [[6, '1.1'], [17, 'A.1']]) {
    await page.goto(`${base}slides/#/${no}`)
    const slide = page.locator(`#slide-content .slidev-page-${no}`)
    await slide.locator('.theorem-number').waitFor()
    assert.equal(await slide.locator('.scholarly-ref-unresolved').count(), 0)
    assert.equal(await slide.locator('.theorem-number').textContent(), number)
  }
  assert.deepEqual(errors, [])
  assert.equal(await readFile(new URL('./slides.md', import.meta.url), 'utf8'), source)
  const report = { sourceSha256: createHash('sha256').update(source).digest('hex'), slidesPDFPages: pdfs[0].getPageCount(), notesPDFPages: pdfs[1].getPageCount(), mainNumberedSlides: structure.mainTotal, appendixNumberedSlides: structure.appendixTotal, bookmarks: bookmarkPages, toc, mapping, teacher, checkedRoundTrips: units.length, browserErrors: errors }
  await writeFile(path.join(output, 'verification.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify(report, null, 2))
} finally {
  await browser?.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}
