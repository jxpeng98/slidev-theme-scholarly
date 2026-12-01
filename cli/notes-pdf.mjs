import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

function pagedPolyfillPath(cwd) {
  const require = createRequire(path.resolve(cwd, 'package.json'))
  try {
    // Paged.js exposes its entry point but restricts direct dist/ subpath imports.
    return path.resolve(path.dirname(require.resolve('pagedjs')), '../dist/paged.polyfill.js')
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error
    throw new Error('Lecture notes PDF export requires Paged.js. Run pnpm add -D pagedjs in the project.')
  }
}

// Runs in the isolated print document, never in the live Slidev app.
function prepareNotesPrintDocument() {
  const root = document.querySelector('.scholarly-notes')
  const outline = root.querySelector('.notes-outline')
  const toc = document.createElement('nav')
  toc.className = 'notes-pdf-toc'
  const heading = document.createElement('h2')
  heading.textContent = outline.querySelector('summary').textContent
  toc.setAttribute('aria-label', heading.textContent)
  toc.append(heading, outline.querySelector('ol').cloneNode(true))
  root.querySelector('.notes-section').before(toc)
  toc.classList.add('notes-pdf-toc-compact')
  // A large grid cannot paginate reliably; keep long contents in normal flow.
  if (toc.getBoundingClientRect().height > 90 * 96 / 25.4) toc.classList.remove('notes-pdf-toc-compact')
  root.querySelectorAll('.notes-toolbar,.notes-outline,.notes-skip,.notes-end > a').forEach(el => el.remove())
  root.querySelectorAll('.notes-flow').forEach(flow => flow.replaceChildren(flow.querySelector('.notes-reading-body')))
  // Only short tables are atomic; long tables retain row-level pagination.
  root.querySelectorAll('.notes-flow table,.notes-supplement table,.notes-speaker table').forEach(table => {
    if (table.getBoundingClientRect().height <= 90 * 96 / 25.4) table.classList.add('notes-pdf-keep-table')
  })
  root.querySelectorAll('.notes-section').forEach(section => {
    const heading = section.querySelector('h2').cloneNode(true)
    const number = heading.querySelector('.notes-section-number')
    if (number) number.append(' ')
    section.dataset.notesChapter = heading.textContent.trim()
  })
  root.querySelectorAll('.notes-unit-heading > a').forEach(anchor => {
    const label = document.createElement('span')
    label.textContent = anchor.textContent
    anchor.replaceWith(label)
  })

  let number = 0
  for (const unit of root.querySelectorAll('.notes-unit')) {
    const assigned = new Map()
    const refs = [...unit.querySelectorAll('.footnote-ref a')].filter(ref => !ref.closest('.notes-slide-frame,.footnotes'))
    for (const ref of refs) {
      const id = decodeURIComponent(ref.getAttribute('href').split('#').at(-1))
      const speaker = Boolean(ref.closest('.notes-speaker'))
      const definition = [...unit.querySelectorAll('.footnote-item')].find(el => el.id === id && Boolean(el.closest('.notes-speaker')) === speaker)
      if (!definition) throw new Error(`Footnote ${id} has no definition in ${unit.id}.`)
      if (!assigned.has(definition)) {
        number += 1
        assigned.set(definition, number)
        const note = document.createElement('span')
        note.className = 'notes-pdf-footnote'
        note.id = `notes-pdf-fn-${number}`
        note.dataset.notesFootnoteId = note.id
        note.innerHTML = definition.innerHTML
        note.querySelectorAll('.footnote-backref').forEach(el => el.remove())
        ref.closest('.footnote-ref').replaceWith(note)
      } else {
        ref.textContent = String(assigned.get(definition))
        ref.href = `#notes-pdf-fn-${assigned.get(definition)}`
        ref.dataset.notesFootnoteTarget = `notes-pdf-fn-${assigned.get(definition)}`
        ref.closest('.footnote-ref').removeAttribute('id')
      }
    }
    // Fixed-layout slides retain their own footnotes as part of the slide frame.
    unit.querySelectorAll('.footnotes,.footnotes-sep').forEach(el => {
      if (!el.closest('.notes-slide-frame')) el.remove()
    })
  }
  root.querySelectorAll('a[href]').forEach(anchor => {
    const url = new URL(anchor.getAttribute('href'), document.baseURI)
    if (url.origin !== new URL(document.baseURI).origin) return
    const id = decodeURIComponent(url.hash.split('#').at(-1))
    if (id && root.querySelector(`#${CSS.escape(id)}`)) anchor.setAttribute('href', `#${id}`)
    else anchor.removeAttribute('href')
  })
  root.querySelectorAll('.notes-slide-frame').forEach(frame => {
    const slide = frame.querySelector('.print-slide-container')
    const scale = frame.clientWidth / parseFloat(slide.style.width)
    frame.style.setProperty('--notes-slide-scale', scale)
    frame.style.setProperty('--notes-slide-height', `${parseFloat(slide.style.height) * scale}px`)
  })
  return { footnotes: number, contents: toc.querySelectorAll('a').length }
}

export async function renderNotesPDF(source, options = {}) {
  const polyfill = pagedPolyfillPath(options.cwd || process.cwd())
  const snapshot = await source.evaluate(() => {
    const original = document.querySelector('.scholarly-notes')
    const root = original.cloneNode(true)
    const variables = getComputedStyle(original)
    for (const name of variables) if (name.startsWith('--')) root.style.setProperty(name, variables.getPropertyValue(name))
    root.querySelectorAll('canvas').forEach((canvas, i) => {
      const image = document.createElement('img')
      image.src = original.querySelectorAll('canvas')[i].toDataURL()
      image.alt = canvas.getAttribute('aria-label') || 'Chart'
      image.width = canvas.width; image.height = canvas.height
      canvas.replaceWith(image)
    })
    if (root.querySelector('iframe,video,audio,input,select,textarea'))
      throw new Error('Notes PDF needs a static alternative for embedded media and form controls.')
    root.querySelectorAll('script').forEach(el => el.remove())
    root.querySelectorAll('*').forEach(el => {
      for (const attr of [...el.attributes]) if (/^on/i.test(attr.name)) el.removeAttribute(attr.name)
    })
    return {
      body: root.outerHTML,
      variables: root.style.cssText,
      styles: [...document.head.querySelectorAll('style,link[rel="stylesheet"]')].map(el => el.outerHTML).join('\n'),
      base: location.href, lang: document.documentElement.lang,
      title: root.querySelector('.notes-cover h1').textContent.trim(),
      edition: root.querySelector('.notes-edition').textContent.trim(),
    }
  })
  const page = await source.context().newPage()
  page.setDefaultTimeout(options.timeout || 30000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('requestfailed', request => errors.push(request.url()))
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`) })
  try {
    const escape = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
    const cssString = value => JSON.stringify(value.replace(/\s+/g, ' '))
    const css = await readFile(new URL('../styles/notes-pdf.css', import.meta.url), 'utf8')
    const paginationCSS = `${css}\n@page { size: ${options.paper === 'letter' ? 'Letter' : 'A4'}; @bottom-left { content: ${cssString(snapshot.edition)}; } }`
    await page.emulateMedia({ media: 'print' })
    const printURL = new URL('__scholarly_pdf__.html', snapshot.base).href
    const html = `<!doctype html><html lang="${escape(snapshot.lang)}" class="scholarly-notes-mode" style="${escape(snapshot.variables)}"><head><meta charset="utf-8"><base href="${escape(printURL)}"><title>${escape(snapshot.title)}</title>${snapshot.styles}<style>${css}</style><style>
      @page { size: ${options.paper === 'letter' ? 'Letter' : 'A4'}; @bottom-left { content: ${cssString(snapshot.edition)}; } }
    </style></head><body>${snapshot.body}</body></html>`
    await page.route(printURL, route => route.fulfill({ contentType: 'text/html; charset=utf-8', body: html }))
    await page.goto(printURL, { waitUntil: 'networkidle' })
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(image => image.decode())) })
    await page.locator('.scholarly-notes').evaluate((root, width) => { root.style.width = width }, options.paper === 'letter' ? '175.9mm' : '170mm')
    const expected = await page.evaluate(prepareNotesPrintDocument)
    await page.evaluate(() => { window.PagedConfig = { auto: false } })
    await page.addScriptTag({ path: polyfill })
    // Paged.js owns the page boxes, headers, target counters and footnote space together.
    const result = await page.evaluate(async ({ timeout, paginationCSS }) => {
      let timer
      try {
        // Chromium handles the theme CSS; Paged.js only parses its own print rules.
        const styles = [{ [document.baseURI]: paginationCSS }]
        const content = document.createDocumentFragment()
        content.append(document.querySelector('.scholarly-notes'))
        window.Paged.registerHandlers(class extends window.Paged.Handler {
          onOverflow(range, rendered, bounds) {
            if (!range) return
            const node = range.startContainer.nodeType === 1
              ? range.startContainer.childNodes[range.startOffset] || range.startContainer
              : range.startContainer.parentElement
            const element = node.nodeType === 1 ? node : node.parentElement
            // Leave room for the closing border after trimming a long table fragment.
            const overflowRow = [...(element?.closest('table:not(.notes-pdf-keep-table)')?.rows || [])].find(row => {
              const rect = row.getBoundingClientRect()
              return row.dataset.ref && rect.height <= bounds.height && (rect.left > bounds.right || rect.bottom > bounds.bottom - 1)
            })
            if (overflowRow) {
              range.setStartBefore(overflowRow)
              return range
            }
            const table = element?.closest('.notes-pdf-keep-table')
            if (!table || table.getBoundingClientRect().height > bounds.height) return
            // Paged.js otherwise breaks at a row even inside a break-inside:avoid table.
            let start = table
            while (start.parentElement !== rendered) {
              const previous = start.previousElementSibling
              if (previous && getComputedStyle(previous).breakAfter !== 'avoid') break
              const candidate = previous || start.parentElement
              if (!candidate || (candidate.getClientRects().length && table.getBoundingClientRect().bottom - candidate.getBoundingClientRect().top > bounds.height)) break
              start = candidate
            }
            range.setStartBefore(start)
            return range
          }
          renderNode(node, source) {
            const table = (node.nodeType === 1 ? node : node.parentElement)?.closest('table')
            const original = (source.nodeType === 1 ? source : source.parentElement)?.closest('table')
            if (!table?.dataset.splitFrom || table.tHead || !original?.tHead) return
            // Insert before measuring this fragment so repeated headings reserve real space.
            const heading = original.tHead.cloneNode(true)
            for (const el of [heading, ...heading.querySelectorAll('*')]) {
              el.removeAttribute('id'); el.removeAttribute('data-ref')
            }
            table.prepend(heading)
          }
        })
        const flow = await Promise.race([
          window.PagedPolyfill.preview(content, styles),
          new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Notes pagination timed out. Check oversized content or increase --timeout.')), timeout) }),
        ])
        return { pages: flow.total }
      } finally { clearTimeout(timer) }
    }, { timeout: options.timeout || 30000, paginationCSS })
    await page.evaluate(() => document.fonts.ready)
    const report = await page.evaluate(() => {
      const pages = [...document.querySelectorAll('.pagedjs_page')]
      for (const page of pages) {
        const chapter = page.querySelector('.notes-section')?.dataset.notesChapter
        const header = page.querySelector('.pagedjs_margin-top-left .pagedjs_margin-content')
        if (chapter && header) {
          header.classList.add('notes-pdf-running-header')
          header.textContent = chapter
        }
      }
      const toc = [...document.querySelectorAll('.pagedjs_pages .notes-pdf-toc a')].map(link => {
        const target = document.querySelector(`.pagedjs_pages #${CSS.escape(link.getAttribute('href').slice(1))}`)
        const page = target?.closest('.pagedjs_page')
        return { title: link.textContent.trim(), page: Number(page?.dataset.pageNumber || 0) }
      })
      const footnotes = [...document.querySelectorAll('.pagedjs_footnote_area .notes-pdf-footnote')]
      if (document.querySelector('.pagedjs_page_content .notes-pdf-footnote:not([data-footnote-call])'))
        throw new Error('A footnote remained in the body instead of the page footnote area.')
      for (const ref of document.querySelectorAll('[data-notes-footnote-target]')) {
        const note = footnotes.find(note => note.dataset.notesFootnoteId === ref.dataset.notesFootnoteTarget)
        if (!note) throw new Error('A repeated footnote reference lost its target.')
        ref.href = `#${note.id}`
      }
      const missing = toc.filter(item => !item.page)
      if (missing.length) throw new Error(`Unresolved contents target: ${missing.map(item => item.title).join(', ')}`)
      for (const area of document.querySelectorAll('.pagedjs_footnote_content')) {
        if (area.scrollHeight > area.clientHeight + 2) throw new Error('A footnote exceeds its page area. Shorten it or move the extended explanation into the Notes body.')
      }
      return { toc, footnotes: new Set(footnotes.map(note => note.dataset.ref)).size, pages: pages.length }
    })
    if (report.footnotes !== expected.footnotes || report.toc.length !== expected.contents || !result.pages)
      throw new Error('Notes pagination lost a section or footnote. Check the source before exporting.')
    if (errors.length) throw new Error(`Notes PDF rendering failed: ${errors.join('; ')}`)
    const pdf = await page.pdf({ printBackground: true, preferCSSPageSize: true, tagged: true, outline: true, displayHeaderFooter: false })
    return { pdf, ...report }
  } catch (error) {
    if (errors.length) throw new Error(`Notes PDF rendering failed: ${errors.join('; ')}`, { cause: error })
    throw error
  } finally { await page.close() }
}
