import path from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { findContentOverflows } from '../shared/overflow.mjs'
import { findProjectNotesComponent } from '../shared/notes-alias.mjs'
import { stripNotes } from '../shared/notes.mjs'

export async function loadExportRuntime(name, cwd, install = 'pnpm add -D @slidev/cli playwright-chromium, then pnpm exec playwright install chromium') {
  try {
    const require = createRequire(path.join(cwd, 'package.json'))
    // Slidev exposes an ESM-only entry; its public wildcard also exposes dist.
    const module = await import(pathToFileURL(require.resolve(name === '@slidev/cli' ? `${name}/dist/index.mjs` : name)).href)
    return module.default ?? module
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND' && error.code !== 'ERR_MODULE_NOT_FOUND') throw error
    throw new Error(`This command needs ${name} in the project. Run ${install}.`)
  }
}

export async function resolveSlidesForExport(resolveOptions, entry) {
  const options = await resolveOptions({ entry }, 'export')
  // Slidev's programmatic server doesn't install the CLI's preparser. Strip Notes before Markdown hoists their footnotes.
  const notesAlias = !findProjectNotesComponent(entry)
  for (const slide of options.data.slides) slide.content = stripNotes(slide.content, notesAlias)
  return options
}

export async function checkBeforeExport(entry, args) {
  try {
    printOverflowReport(await checkOverflow(entry, overflowOptions(args)))
  } catch (error) {
    console.warn(`[overflow] check skipped: ${error.message ?? error}`)
  }
}

export async function checkOverflow(entry, requested = {}) {
  const cwd = requested.cwd || process.cwd()
  const { createServer, resolveOptions, parser } = await loadExportRuntime('@slidev/cli', cwd)
  const { chromium } = await loadExportRuntime('playwright-chromium', cwd)
  let server, browser
  try {
    const options = await resolveSlidesForExport(resolveOptions, path.resolve(cwd, entry))
    const settings = { ...options.data.config.export,
      ...Object.fromEntries(Object.entries(requested).filter(([, value]) => value !== undefined)) }
    const { range, wait = 300, timeout = 30000, executablePath, waitUntil = 'networkidle' } = settings
    const dark = settings.dark || options.data.config.colorSchema === 'dark'
    const withClicks = settings.withClicks ?? settings.format === 'pptx'
    const pages = new Set(parser.parseRangeString(options.data.slides.length, range))
    if (!pages.size) throw new Error('The slide range contains no pages.')
    server = await createServer(options, { server: { port: 0, host: '127.0.0.1' }, clearScreen: false, logLevel: 'error' })
    await server.listen()
    browser = await chromium.launch({ headless: true, executablePath })
    const page = await browser.newPage({ viewport: { width: options.data.config.canvasWidth, height: Math.round(options.data.config.canvasWidth / options.data.config.aspectRatio) }, colorScheme: dark ? 'dark' : 'light' })
    page.setDefaultTimeout(timeout)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.addInitScript(() => localStorage.setItem('slidev-wake-lock', 'false'))
    const query = new URLSearchParams()
    query.set('print', withClicks ? 'clicks' : 'true')
    if (range) query.set('range', range)
    const base = server.config.base
    const route = options.data.config.routerMode === 'hash' ? `?${query}#print` : `print?${query}`
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}${base}${route}`, { waitUntil: waitUntil === 'none' ? 'domcontentloaded' : waitUntil, timeout })
    await page.locator('#print-container .slidev-layout').first().waitFor({ state: 'attached' })
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map(image => image.decode().catch(() => {})))
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })
    if (wait > 0) await page.waitForTimeout(wait)
    if (errors.length) throw new Error(`Slide rendering failed: ${errors.join('; ')}`)
    const findings = [], checked = new Set()
    let statesChecked = 0
    const slides = page.locator('#print-container .slidev-layout')
    for (let index = 0; index < await slides.count(); index++) {
      const slide = slides.nth(index)
      const meta = await slide.evaluate(el => {
        return { slide: Number(el.closest('[data-slidev-no]')?.getAttribute('data-slidev-no')),
          click: Number(el.closest('.print-slide-container')?.id.split('-')[1]) - 1,
          title: el.querySelector('h1,h2')?.textContent?.trim() || '', layout: el.className }
      })
      if (!withClicks) delete meta.click
      // Match Slidev's own range parser even when the print route mounts all pages.
      if (!pages.has(meta.slide)) continue
      checked.add(meta.slide)
      statesChecked++
      for (const finding of await slide.evaluate(findContentOverflows)) findings.push({ ...meta, ...finding })
    }
    if ([...pages].some(number => !checked.has(number)))
      throw new Error('Some requested slides did not render; the overflow check is incomplete.')
    return { entry: path.resolve(cwd, entry), slidesChecked: checked.size, statesChecked, findings }
  } finally {
    await browser?.close()
    await server?.close()
  }
}

export function printOverflowReport(report) {
  if (!report.findings.length) {
    console.log(`[overflow] ${report.slidesChecked} slide(s) checked; no overflow found.`)
    return
  }
  console.warn(`[overflow] ${report.findings.length} content overflow warning(s):`)
  const shown = new Map()
  for (const finding of report.findings) {
    const count = (shown.get(finding.slide) || 0) + 1
    shown.set(finding.slide, count)
    if (count > 5) continue
    console.warn(`  Slide ${finding.slide}${finding.click === undefined ? '' : ` (click ${finding.click})`}: ${finding.element} overflows ${finding.horizontal}px horizontally / ${finding.vertical}px vertically — ${finding.text}\n    ${finding.suggestion}`)
  }
  if ([...shown.values()].some(count => count > 5)) console.warn('  Showing up to 5 warnings per slide. Use check-overflow --json for the full report.')
}

export function overflowOptions(args) {
  const value = name => {
    const direct = args.find(arg => arg.startsWith(name + '='))
    const index = args.indexOf(name)
    return direct ? direct.slice(name.length + 1) : index >= 0 ? args[index + 1] : undefined
  }
  const milliseconds = (name, fallback) => {
    const raw = value(name)
    if (raw === undefined) return fallback
    const number = Number(raw)
    if (!Number.isFinite(number) || number < 0) throw new Error(`${name} must be a non-negative number.`)
    return number
  }
  return { range: value('--range'), dark: args.includes('--dark') || undefined,
    withClicks: args.includes('--with-clicks') || undefined, format: value('--format'),
    executablePath: value('--executable-path'), waitUntil: value('--wait-until'),
    wait: milliseconds('--wait'), timeout: milliseconds('--timeout') }
}
