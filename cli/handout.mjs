import path from 'node:path'
import { mkdir, writeFile } from 'node:fs/promises'
import { handoutOptions, handoutRange } from '../shared/handout.mjs'
import { loadExportRuntime, printOverflowReport } from './overflow.mjs'
import { findContentOverflows } from '../shared/overflow.mjs'

export async function exportHandout(entry, requested = {}) {
  const settings = handoutOptions(requested)
  const cwd = requested.cwd || process.cwd()
  const { createServer, resolveOptions } = await loadExportRuntime('@slidev/cli', cwd)
  const { chromium } = await loadExportRuntime('playwright-chromium', cwd)
  const previousEdition = process.env.SCHOLARLY_NOTES_EDITION
  let server, browser
  try {
    process.env.SCHOLARLY_NOTES_EDITION = settings.audience
    const options = await resolveOptions({ entry: path.resolve(cwd, entry) }, 'export')
    const range = handoutRange(options.data.slides.length, requested.range)
    const expected = range.filter(no => options.data.slides[no - 1]?.frontmatter.handout !== false)
    if (!expected.length) throw new Error('No handout slides in this range. Check --range and handout: false.')
    server = await createServer(options, { server: { port: 0, host: '127.0.0.1' }, clearScreen: false, logLevel: 'error' })
    await server.listen()
    browser = await chromium.launch({ headless: true, executablePath: requested.executablePath })
    const page = await browser.newPage({ viewport: { width: 1100, height: 1000 }, colorScheme: 'light' })
    const timeout = requested.timeout ?? 30000
    page.setDefaultTimeout(timeout)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.addInitScript(() => localStorage.setItem('slidev-wake-lock', 'false'))
    const query = new URLSearchParams({ print: 'true', ...settings, perPage: String(settings.perPage) })
    if (requested.range) query.set('range', requested.range)
    const route = options.data.config.routerMode === 'hash' ? `?${query}#handout` : `handout?${query}`
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}${server.config.base}${route}`, { waitUntil: 'networkidle', timeout })
    for (const no of expected)
      await page.locator(`[data-handout-slide="${no}"] .slidev-layout`).waitFor({ state: 'attached' })
    await page.waitForFunction(() => !document.querySelector('.slidev-slide-loading'))
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map(image => image.decode().catch(() => {})))
    })
    if (requested.wait ?? 300) await page.waitForTimeout(requested.wait ?? 300)
    const failure = await page.locator('.handout-error').allTextContents()
    if (failure.length || errors.length) throw new Error(`Handout rendering failed: ${[...failure, ...errors].join('; ')}`)
    const findings = []
    // Measure at the authored size; thumbnail zoom introduces rounding noise in text bounds.
    const measureStyle = await page.addStyleTag({ content: '.handout-slide-frame > .print-slide-container { zoom: 1 !important; }' })
    for (const no of expected) {
      const slide = page.locator(`[data-handout-slide="${no}"] .slidev-layout`)
      for (const finding of await slide.evaluate(findContentOverflows)) findings.push({ slide: no, ...finding })
    }
    await measureStyle.evaluate(el => el.remove())
    printOverflowReport({ slidesChecked: expected.length, findings })
    // Teacher copies default to private/, which the course starters keep out of Git and deployments.
    let output = requested.output || `${settings.audience === 'teacher' ? 'private/' : ''}${path.basename(entry, path.extname(entry))}-handout-${settings.audience}${settings.speakerNotes ? '-speaker-notes' : ''}.pdf`
    if (!output.toLowerCase().endsWith('.pdf')) output += '.pdf'
    output = path.resolve(cwd, output)
    // Render before writing: a failed export must not replace an existing handout.
    const pdf = await page.pdf({ printBackground: true, preferCSSPageSize: true, tagged: true })
    await mkdir(path.dirname(output), { recursive: true })
    await writeFile(output, pdf)
    return { output, slides: expected.length, ...settings }
  } finally {
    if (previousEdition === undefined) delete process.env.SCHOLARLY_NOTES_EDITION
    else process.env.SCHOLARLY_NOTES_EDITION = previousEdition
    await browser?.close()
    await server?.close()
  }
}

export function printHandoutHelp(cliName = 'scholarly') {
  console.log(`Usage: ${cliName} handout [entry.md] [options]

Experimental: commands, options and output may change in any minor release.

  --audience student|teacher   Select the edition (default: student)
  --speaker-notes              Include presenter notes in the teacher edition
  --layout notes|compact      One large slide with reading notes, or a compact grid (default: notes)
  --paper a4|letter           Paper size (default: a4)
  --per-page 2|4|6            Slides per compact page (default: 4)
  --range 1,3-5               Physical slide numbers; handout: false pages are omitted
  --output path.pdf          Default: <entry>-handout-student.pdf; teacher copies go to
                             private/<entry>-handout-teacher[-speaker-notes].pdf
  --wait ms                  Extra render delay (default: 300)
  --timeout ms               Browser timeout (default: 30000)
  --executable-path path     Chromium executable

The Handout places <Notes> and <HandoutNotes> below each slide for the selected edition. Long notes continue on extra pages.
Click animations use their final state. Compact pages omit all notes.
Student PDFs never include presenter notes. Source Markdown is not modified.`)
}
