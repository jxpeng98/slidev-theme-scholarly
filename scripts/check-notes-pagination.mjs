import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { chromium } from 'playwright-chromium'
import { renderNotesPDF } from '../cli/notes-pdf.mjs'

const output = new URL('../artifacts/notes-pagination/', import.meta.url)
const require = createRequire(import.meta.url)
const { PDFDocument, PDFName } = createRequire(require.resolve('@slidev/cli/bin/slidev.mjs'))('pdf-lib')
await mkdir(output, { recursive: true })
const css = await readFile(new URL('../styles/notes.css', import.meta.url), 'utf8')
const paragraph = '<p>Least squares compares predictions under the same loss function. A numerical result should be interpreted together with the assumptions and the validation design. Repeating a calculation does not provide independent evidence for a model.</p>'
const ref = id => `<sup class="footnote-ref"><a href="#fn${id}">[${id}]</a></sup>`
const footnote = (id, content) => `<li class="footnote-item" id="fn${id}"><p>${content}<a class="footnote-backref" href="#fnref${id}">↩</a></p></li>`
const section = (id, title, content) => `<section class="notes-section" id="section-${id}"><h2>${title}</h2><article class="notes-unit" id="unit-${id}"><header class="notes-unit-heading"><h3>Shared lesson</h3><a href="/1">Slide ${id}</a></header><div class="notes-source"><div class="notes-flow"><div class="notes-reading-body">${content}</div></div></div></article></section>`
const browser = await chromium.launch()
try {
  const context = await browser.newContext()
  const source = await context.newPage()
  let printStyles
  context.on('page', page => {
    const pdf = page.pdf.bind(page)
    page.pdf = async options => {
      printStyles = await page.evaluate(() => {
        const style = selector => getComputedStyle(document.querySelector(selector))
        const speaker = document.querySelector('.notes-speaker .slidev-note')
        return {
          paper: style('.pagedjs_pagebox').backgroundColor,
          ink: style('.scholarly-notes').color,
          footnote: style('.pagedjs_footnote_area .notes-pdf-footnote').color,
          title: style('.notes-cover h1').color,
          chapter: style('.notes-section > h2').color,
          unit: style('.notes-unit-heading h3').color,
          innerHeading: style('.notes-reading-body h2').color,
          link: style('.notes-pdf-footnote a').color,
          font: style('.scholarly-notes').fontFamily,
          size: style('.scholarly-notes').fontSize,
          speaker: speaker && { size: getComputedStyle(speaker).fontSize, lineHeight: getComputedStyle(speaker).lineHeight, overflow: getComputedStyle(speaker).overflow, width: speaker.clientWidth, column: speaker.closest('.notes-source').clientWidth },
        }
      })
      return pdf(options)
    }
  })
  const html = `<!doctype html><html lang="en" class="scholarly-notes-mode"><head><meta charset="utf-8"><style>${css}</style></head><body><div class="scholarly-notes"><aside class="notes-outline"><summary>Contents</summary><ol><li><a href="#section-1">1 First chapter</a></li><li><a href="#section-2">2 Second chapter</a></li></ol></aside><main class="notes-workspace"><header class="notes-cover"><h1>Academic pagination 中文讲义</h1><p class="notes-edition">Student edition</p></header>
  ${section(1, '1 First chapter', `<h2>Reading heading</h2><p>FIRST_CALL${ref(1)} and SECOND_CALL${ref(2)}. REPEATED_CALL${ref(1)}.</p>${paragraph.repeat(15)}<section class="footnotes"><ol>${footnote(1, 'FIRST_NOTE: Footnotes occupy space below the body, above the page footer.')}${footnote(2, 'SECOND_NOTE: Another note on the same page, with <em>emphasis</em> and an <a href="https://example.org/">external link</a>.')}</ol></section>`)}
  ${section(2, '2 Second chapter', `${paragraph.repeat(2)}<p>THIRD_CALL${ref(1)}</p>${paragraph.repeat(4)}<section class="footnotes"><ol>${footnote(1, 'THIRD_NOTE: Local Markdown IDs can repeat on a different slide; PDF numbers remain unique.')}</ol></section>`)}
  </main></div></body></html>`
  await source.route('http://notes.test/', route => route.fulfill({ body: html, contentType: 'text/html' }))
  await source.goto('http://notes.test/')
  for (const paper of ['a4', 'letter']) {
    const result = await renderNotesPDF(source, { paper })
    const filename = new URL(`pagination-${paper}.pdf`, output)
    await writeFile(filename, result.pdf)
    const document = await PDFDocument.load(result.pdf)
    let internalLinks = 0
    for (const page of document.getPages()) {
      for (const ref of page.node.Annots()?.asArray() || []) {
        const annotation = document.context.lookup(ref)
        const action = annotation.lookup(PDFName.of('A'))
        const uri = action?.lookup(PDFName.of('URI'))?.decodeText()
        assert.ok(!uri?.includes('notes.test'), 'PDF links must not point to the temporary server')
        if (annotation.has(PDFName.of('Dest'))) internalLinks += 1
      }
    }
    assert.ok(internalLinks >= 6, 'contents, footnotes and repeated references remain internal PDF links')
    const pages = execFileSync('pdftotext', ['-layout', filename.pathname, '-'], { encoding: 'utf8' }).split('\f').filter(text => text.trim())
    assert.equal(result.pages, pages.length, 'one physical PDF page per paginated page')
    assert.match(pages[0], /中文讲义/, 'UTF-8 survives the isolated print document')
    assert.equal(result.footnotes, 3)
    assert.match(pages.join('\n'), /1\. FIRST_NOTE/)
    assert.match(pages.join('\n'), /2\. SECOND_NOTE/)
    assert.match(pages.join('\n'), /3\. THIRD_NOTE/)
    const boxes = execFileSync('pdftotext', ['-bbox', filename.pathname, '-'], { encoding: 'utf8' })
    for (const text of ['FIRST_NOTE:', 'SECOND_NOTE:', 'THIRD_NOTE:']) {
      const position = boxes.match(new RegExp(`<word xMin="[^"]+" yMin="([^"]+)"[^>]*>${text}</word>`))
      assert.ok(position && Number(position[1]) > (paper === 'a4' ? 841 : 792) * .7, `${text} sits in the page-bottom area`)
    }
    assert.equal(result.toc.length, 2)
    assert.match(pages[0], /FIRST_CALL/, 'title, contents and body share the first page')
    assert.equal(result.toc[0].page, 1, 'no forced cover or contents page')
    for (const item of result.toc) {
      assert.match(pages[0], new RegExp(`${item.title}\\s+${item.page}`), 'contents prints the actual page number')
      assert.ok(pages[item.page - 1].includes(item.title), 'contents target is on the reported page')
    }
    for (const [call, note] of [['FIRST_CALL', 'FIRST_NOTE'], ['SECOND_CALL', 'SECOND_NOTE'], ['THIRD_CALL', 'THIRD_NOTE']]) {
      const callPage = pages.findIndex(text => text.includes(call))
      assert.equal(callPage, pages.findIndex(text => text.includes(note)), 'footnote starts on the reference page')
      assert.equal(pages.join('').split(note).length - 1, 1, 'footnote definition appears once')
      assert.ok(pages[callPage].indexOf(note) > pages[callPage].indexOf(call), 'footnote follows the body')
    }
    assert.ok(pages.slice(result.toc[1].page).every(text => text.trimStart().startsWith('2 Second chapter')), 'continuation pages carry the chapter header')
    assert.ok(pages[result.toc[1].page - 1].trimStart().startsWith('1 First chapter'), 'a mid-page chapter change retains the chapter at page start')
    assert.equal(await source.locator('.footnotes').count(), 2, 'export leaves the reading source untouched')
    await writeFile(new URL(`pagination-${paper}.json`, output), JSON.stringify(result, (key, value) => key === 'pdf' ? undefined : value, 2))
  }
  for (const [paper, ink, accent] of [['#cfe5f6', '#111111', '#173e68'], ['#0f172a', '#e5edf7', '#bfd5f0']]) {
    await source.locator('html').evaluate((el, colors) => {
      // These inherited tokens are supplied by Slidev's existing theme setup.
      for (const [name, value] of Object.entries(colors)) el.style.setProperty(name, value)
    }, { '--scholarly-canvas-bg': paper, '--scholarly-canvas-fg': ink, '--slidev-theme-primary': '#173e68', '--scholarly-content-accent-fg': accent, '--scholarly-font-body': 'Georgia' })
    const result = await renderNotesPDF(source)
    const rgb = hex => `rgb(${hex.slice(1).match(/../g).map(v => parseInt(v, 16)).join(', ')})`
    assert.equal(printStyles.paper, 'rgb(255, 255, 255)', 'paper stays white with light or dark Slides')
    assert.equal(printStyles.ink, 'rgb(34, 34, 34)', 'body stays dark regardless of the slide canvas')
    assert.equal(printStyles.footnote, printStyles.ink, 'page-bottom notes use the readable print foreground')
    for (const role of ['title', 'chapter', 'unit', 'innerHeading', 'link'])
      assert.equal(printStyles[role], rgb('#173e68'), `${role} follows the theme primary instead of the dark-mode canvas accent`)
    assert.match(printStyles.font, /Georgia/, 'PDF uses the slide font theme')
    assert.equal(printStyles.size, '14.6667px', 'density does not shrink the 11pt body')
    await writeFile(new URL(paper === '#cfe5f6' ? 'pagination-blue.pdf' : 'pagination-dark.pdf', output), result.pdf)
  }
  await source.locator('html').evaluate(el => el.removeAttribute('style'))
  await source.locator('#unit-2').evaluate(el => el.classList.add('notes-break-before'))
  const explicitBreak = await renderNotesPDF(source)
  const breakPath = new URL('pagination-explicit-break.pdf', output)
  await writeFile(breakPath, explicitBreak.pdf)
  const breakPages = execFileSync('pdftotext', ['-layout', breakPath.pathname, '-'], { encoding: 'utf8' }).split('\f')
  const firstChapterPage = explicitBreak.toc[0].page - 1
  const secondCallPage = breakPages.findIndex(text => text.includes('THIRD_CALL'))
  assert.ok(secondCallPage > firstChapterPage, 'author-requested page breaks remain supported')
  assert.ok(!breakPages[secondCallPage].includes('REPEATED_CALL'))
  await source.locator('#unit-2').evaluate(el => el.classList.remove('notes-break-before'))
  const longText = `LONG_NOTE_START ${'A detailed explanation remains part of the footnote rather than the main body. '.repeat(40)} LONG_NOTE_END`
  await source.locator('#fn1').first().evaluate((el, text) => { el.querySelector('p').textContent = text }, longText)
  const longResult = await renderNotesPDF(source)
  const longPath = new URL('pagination-long-note.pdf', output)
  await writeFile(longPath, longResult.pdf)
  const longPDFText = execFileSync('pdftotext', ['-layout', longPath.pathname, '-'], { encoding: 'utf8' })
  assert.equal(longPDFText.split('LONG_NOTE_START').length - 1, 1)
  assert.equal(longPDFText.split('LONG_NOTE_END').length - 1, 1)
  assert.equal(longPDFText.replace(/\s+/g, ' ').split('A detailed explanation remains part of the footnote rather than the main body.').length - 1, 40, 'long footnotes retain every sentence')
  await source.locator('#unit-2 .notes-source').evaluate(container => {
    const frame = document.createElement('div')
    frame.className = 'notes-slide-frame'
    frame.innerHTML = '<div class="print-slide-container" style="width:980px;height:735px"><div style="width:980px;height:735px;display:flex;justify-content:space-between;font-size:24px"><span>FRAME_LEFT</span><span>FRAME_RIGHT</span></div></div>'
    container.append(frame)
    const speaker = document.createElement('aside')
    speaker.className = 'notes-speaker'
    speaker.innerHTML = '<h4>Teaching notes</h4><div class="prose slidev-note"><p>SPEAKER_CALL<sup class="footnote-ref"><a href="#fn1">1</a></sup></p><section class="footnotes"><ol><li class="footnote-item" id="fn1"><p>SPEAKER_NOTE: Presenter footnote IDs have their own scope.</p></li></ol></section></div>'
    container.append(speaker)
    const table = document.createElement('table')
    table.innerHTML = '<thead><tr><th>REPEAT_COLUMN</th><th>Value</th></tr></thead><tbody>' + Array.from({ length: 80 }, (_, i) => `<tr><td>ROW_${i + 1}_END</td><td>${i + 1}</td></tr>`).join('') + '</tbody>'
    container.querySelector('.notes-reading-body').append(table)
  })
  await source.addStyleTag({ content: '.prose { font: 16px/1.75 sans-serif; max-width: 460px; overflow: auto; }' })
  const framed = await renderNotesPDF(source)
  assert.equal(printStyles.speaker.size, printStyles.size, 'presenter prose uses the same 11pt text as the handout')
  assert.equal(printStyles.speaker.lineHeight, '21.2667px', 'presenter prose uses the PDF line spacing')
  assert.equal(printStyles.speaker.overflow, 'visible', 'presenter prose can paginate instead of creating a scroll container')
  assert.equal(printStyles.speaker.width, printStyles.speaker.column, 'presenter prose fills the printable column')
  const framePath = new URL('pagination-slide-frame.pdf', output)
  await writeFile(framePath, framed.pdf)
  const frameBoxes = execFileSync('pdftotext', ['-bbox', framePath.pathname, '-'], { encoding: 'utf8' })
  const rightEdge = frameBoxes.match(/<word[^>]*xMax="([^"]+)"[^>]*>FRAME_RIGHT<\/word>/)
  assert.ok(rightEdge && Number(rightEdge[1]) < 539, 'preserved slide frames fit the printable column')
  const frameText = execFileSync('pdftotext', ['-layout', framePath.pathname, '-'], { encoding: 'utf8' })
  assert.match(frameText, /4\. SPEAKER_NOTE/)
  const firstTablePage = frameText.split('\f').find(page => page.includes('ROW_1_END'))
  assert.match(firstTablePage, /not provide independent evidence for a model/, 'the long table starts below the preceding prose')
  for (const page of frameText.split('\f').filter(text => text.includes('ROW_'))) assert.match(page, /REPEAT_COLUMN/, 'every table continuation repeats its column headings')
  for (let i = 1; i <= 80; i++) assert.equal(frameText.split(`ROW_${i}_END`).length - 1, 1, `table row ${i} appears exactly once`)
  await source.locator('.scholarly-notes').evaluate(el => { el.dataset.audience = 'teacher' })
  const teacher = await renderNotesPDF(source)
  assert.equal(printStyles.size, '14.6667px', 'teacher spacing retains 11pt body text')
  assert.equal(printStyles.speaker.lineHeight, '20.5333px', 'teacher prose inherits the tighter print spacing')
  const teacherPath = new URL('pagination-teacher.pdf', output)
  await writeFile(teacherPath, teacher.pdf)
  const teacherText = execFileSync('pdftotext', ['-layout', teacherPath.pathname, '-'], { encoding: 'utf8' })
  for (let i = 1; i <= 80; i++) assert.equal(teacherText.split(`ROW_${i}_END`).length - 1, 1, `teacher table row ${i} appears exactly once`)
  await source.locator('.scholarly-notes').evaluate(el => { delete el.dataset.audience })
  await source.locator('#fn1').first().evaluate(el => el.remove())
  await assert.rejects(renderNotesPDF(source), /has no definition/)
  const groupingContext = await browser.newContext()
  const groupingSource = await groupingContext.newPage()
  const groups = [
    ['FORMULA', '<p><span class="katex-display" style="display:block;height:32mm">FORMULA_START<br>y = a + bx<br>FORMULA_END</span></p>'],
    ['WRAPPED', '<div class="slidev-katex-wrapper"><p><span class="katex-display" style="display:block;height:32mm">WRAPPED_START<br>y = a + bx<br>WRAPPED_END</span></p></div>'],
    ['TABLE', `<table><thead><tr><th>TABLE_START</th></tr></thead><tbody>${[1, 2, 3, 4].map(i => `<tr><td>TABLE_ROW_${i}</td></tr>`).join('')}<tr><td>TABLE_END</td></tr></tbody></table>`],
    ['THEOREM', '<div class="theorem-box"><div class="theorem-header">THEOREM_START</div><div class="theorem-content" style="height:32mm"><p>A short theorem stays with its heading.</p><p>THEOREM_END</p></div></div>'],
  ]
  const groupedHTML = `<html class="scholarly-notes-mode"><head><style>${css}</style></head><body><div class="scholarly-notes"><aside class="notes-outline"><summary>Contents</summary><ol>${groups.map(([id]) => `<li><a href="#${id}">${id}</a></li>`).join('')}</ol></aside><main class="notes-workspace"><header class="notes-cover"><h1>Boundary checks</h1><p class="notes-edition">Student edition</p></header>${groups.map(([id, body]) => `<section class="notes-section notes-break-before" id="${id}"><h2>${id} chapter</h2><div style="height:195mm">Filler</div><article class="notes-unit" id="unit-${id}"><h3 class="notes-subsection-heading">${id}_SUBSECTION</h3><header class="notes-unit-heading"><h4>${id}_TITLE</h4><a href="/1">Slide 1</a></header><div class="notes-source"><div class="notes-flow"><div class="notes-reading-body"><h1>Hidden source title</h1><p>${id}_INTRO</p>${body}</div></div></div></article></section>`).join('')}</main></div></body></html>`
  await groupingSource.route('http://grouping.test/', route => route.fulfill({ contentType: 'text/html', body: groupedHTML }))
  await groupingSource.goto('http://grouping.test/')
  for (const [paper, audience] of [['a4', 'student'], ['letter', 'student'], ['a4', 'teacher'], ['letter', 'teacher']]) {
    await groupingSource.locator('.scholarly-notes').evaluate((el, audience) => { el.dataset.audience = audience }, audience)
    const grouped = await renderNotesPDF(groupingSource, { paper })
    const filename = new URL(`pagination-groups-${paper}-${audience}.pdf`, output)
    await writeFile(filename, grouped.pdf)
    const pages = execFileSync('pdftotext', ['-layout', filename.pathname, '-'], { encoding: 'utf8' }).split('\f')
    for (const [id] of groups) {
      const start = pages.findIndex(text => text.includes(`${id}_SUBSECTION`))
      assert.ok(start >= 0)
      for (const marker of ['SUBSECTION', 'TITLE', 'INTRO', 'START', 'END']) {
        assert.equal(pages.findIndex(text => text.includes(`${id}_${marker}`)), start, `${paper}: ${id} heading, introduction and short block stay together`)
        assert.equal(pages.join('').split(`${id}_${marker}`).length - 1, 1, `${id}_${marker} appears once`)
      }
    }
  }
  await groupingSource.locator('.notes-outline ol').evaluate(el => {
    el.innerHTML = Array.from({ length: 90 }, (_, i) => `<li><a href="#FORMULA">CONTENTS_${i + 1}_END</a></li>`).join('')
  })
  await groupingSource.locator('#unit-THEOREM .theorem-content').evaluate((el, paragraph) => {
    el.style.removeProperty('height')
    el.innerHTML = Array.from({ length: 35 }, (_, i) => `<p>PROOF_${i + 1}_END ${paragraph}</p>`).join('')
  }, paragraph.replace(/<\/?p>/g, ''))
  const longContents = await renderNotesPDF(groupingSource)
  const contentsPath = new URL('pagination-long-contents.pdf', output)
  await writeFile(contentsPath, longContents.pdf)
  const contentsText = execFileSync('pdftotext', ['-layout', contentsPath.pathname, '-'], { encoding: 'utf8' })
  for (let i = 1; i <= 90; i++) assert.equal(contentsText.split(`CONTENTS_${i}_END`).length - 1, 1, `long contents entry ${i} appears once`)
  assert.ok(contentsText.split('\f').filter(page => page.includes('CONTENTS_')).length > 1, 'long contents flow across pages')
  for (let i = 1; i <= 35; i++) assert.equal(contentsText.split(`PROOF_${i}_END`).length - 1, 1, `long theorem paragraph ${i} appears once`)
  assert.ok(contentsText.split('\f').filter(page => page.includes('PROOF_')).length > 1, 'oversized theorems can still flow across pages')
  await groupingContext.close()
  console.log('Passed: compact A4/Letter contents, slide palette/font inheritance, chapter headers, UTF-8, page-bottom/long footnotes, repeated references, internal PDF links, explicit breaks, repeated table headers, slide-local IDs, preserved slide frames, unchanged source and missing-note failure.')
  console.log('Passed: A4/Letter heading chains, formula introductions, short tables/theorems and multi-page contents/theorems.')
} finally { await browser.close() }
