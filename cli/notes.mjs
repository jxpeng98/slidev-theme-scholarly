import path from 'node:path'
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { stat, lstat, mkdir, mkdtemp, readdir, readFile, rmdir, writeFile, rename, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { loadExportRuntime } from './overflow.mjs'
import { notesOptions, notesHref } from '../shared/notes.mjs'
import { escapeHtml, writeStaticNotes } from './notes-static.mjs'
import { renderNotesPDF } from './notes-pdf.mjs'

// Teacher copies default to private/, which the course starters keep out of Git and deployments.
function defaultOutput({ audience, speakerNotes }, kind) {
  const edition = `${audience}${speakerNotes ? '-speaker-notes' : ''}`
  if (audience !== 'teacher') return kind === 'site' ? 'dist/notes-site' : `dist/notes-${edition}.pdf`
  return kind === 'site' ? `private/notes-site-${edition}` : `private/notes-${edition}.pdf`
}

const editionName = ({ audience, speakerNotes }) => `${audience || 'unknown'}${speakerNotes ? ' with presenter notes' : ''}`

export function parseNotesArgs(args) {
  const [command, ...rest] = args
  if (!['dev', 'build', 'export'].includes(command)) throw new Error('Use notes dev, notes build or notes export.')
  const options = { command, root: 'slides.md' }
  const allowed = ['audience', ...(command === 'dev' ? ['port', 'open'] : ['output', 'base', 'timeout', 'executable-path', 'speaker-notes']),
    ...(command === 'export' ? ['paper'] : [])]
  let hasRoot = false
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i]
    if (!arg.startsWith('-')) {
      if (hasRoot) throw new Error(`Unexpected argument: ${arg}`)
      options.root = arg
      hasRoot = true
      continue
    }
    const [name, ...inline] = arg.replace(/^--/, '').split('=')
    if (!arg.startsWith('--') || !allowed.includes(name)) throw new Error(`Unknown notes ${command} option: ${arg}`)
    if (name === 'speaker-notes' || name === 'open') {
      if (inline.length) throw new Error(`--${name} takes no value.`)
      options[name === 'open' ? 'open' : 'speakerNotes'] = true
      continue
    }
    const value = inline.length ? inline.join('=') : rest[++i]
    if (!value || value.startsWith('-')) throw new Error(`Missing value for --${name}.`)
    options[name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = value
  }
  notesOptions(options)
  if (options.speakerNotes && options.audience !== 'teacher') throw new Error('--speaker-notes requires --audience teacher.')
  if (options.base && (!options.base.startsWith('/') || options.base.includes('..') || /[?#]/.test(options.base)))
    throw new Error('base must be an absolute URL path such as /course/.')
  for (const name of ['timeout', 'port']) {
    if (options[name] === undefined) continue
    options[name] = Number(options[name])
    if (!Number.isSafeInteger(options[name]) || options[name] < 1 || (name === 'port' && options[name] > 65535))
      throw new Error(`${name} must be a positive integer${name === 'port' ? ' up to 65535' : ''}.`)
  }
  return options
}

async function slidevCommand(args, cwd, audience, environment = {}) {
  const require = createRequire(path.join(cwd, 'package.json'))
  let cli
  try { cli = require.resolve('@slidev/cli/bin/slidev.mjs') }
  catch { throw new Error('Notes needs @slidev/cli in this project. Run pnpm add -D @slidev/cli.') }
  const preview = args[0] !== 'build'
  await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cli, ...args], {
      cwd, stdio: 'inherit', env: { ...process.env, SCHOLARLY_NOTES_EDITION: audience, SCHOLARLY_BUILD_TARGET: 'notes', SCHOLARLY_NOTES_LINKS: '{}', ...environment },
    })
    let stopped = false
    const stop = () => { stopped = true; child.kill('SIGTERM') }
    process.once('SIGINT', stop)
    process.once('SIGTERM', stop)
    child.once('error', reject)
    child.once('exit', (code, signal) => {
      process.removeListener('SIGINT', stop)
      process.removeListener('SIGTERM', stop)
      // Ctrl+C reaches Slidev and this process together; it is the normal way to end a preview.
      if (code === 0 || (preview && (stopped || code === 130 || ['SIGINT', 'SIGTERM', 'SIGHUP'].includes(signal)))) resolve()
      else reject(new Error(`Slidev Notes ${preview ? 'preview' : 'build'} stopped (${signal || code}).`))
    })
  })
}

async function buildSite(entry, out, requested) {
  await slidevCommand(['build', entry, '--out', out, '--base', requested.base || '/',
    ...(requested.speakerNotes ? [] : ['--without-notes'])], requested.cwd, requested.audience)
  await writeFile(path.join(out, '.scholarly-notes.json'), JSON.stringify({ audience: requested.audience, version: 1 }))
}

/** Publish only to an empty directory or a previous build of the same edition; failed builds leave it intact. */
async function publishSite(entry, requested) {
  const output = path.resolve(requested.cwd, requested.output || defaultOutput(requested, 'site'))
  if (entry === output || entry.startsWith(output + path.sep)) throw new Error('Notes output must not contain its source file.')
  const existing = await lstat(output).catch(error => { if (error.code !== 'ENOENT') throw error })
  const contents = existing?.isDirectory() ? await readdir(output, { withFileTypes: true }) : []
  const managed = contents.some(file => file.name === '.scholarly-notes.json' && file.isFile())
  if (existing && !managed && (!existing.isDirectory() || contents.length))
    throw new Error(`Refusing to replace an unmanaged directory: ${output}. Choose an empty output path.`)
  if (managed) {
    const previous = await readFile(path.join(output, '.scholarly-notes.json'), 'utf8').then(JSON.parse).catch(() => ({}))
    if (editionName(previous) !== editionName(requested))
      throw new Error(`Refusing to replace the ${editionName(previous)} edition in ${output} with the ${editionName(requested)} edition. Choose another --output.`)
  }
  await mkdir(path.dirname(output), { recursive: true })
  const stage = await mkdtemp(path.join(path.dirname(output), '.notes-build-'))
  const backup = `${output}.previous-${randomUUID()}`
  try {
    const base = requested.base || '/'
    const notesBase = `${base}notes/`, slidesBase = `${base}slides/`
    const { links, lang, title } = await renderNotes(entry, { ...requested, base: notesBase }, async ({ page, stage: rendered }) =>
      writeStaticNotes(page, rendered, path.join(stage, 'notes'), { notesBase, slidesBase, hashRouter: true }))
    await slidevCommand(['build', entry, '--out', path.join(stage, 'slides'), '--base', slidesBase, '--router-mode', 'hash',
      ...(requested.speakerNotes ? [] : ['--without-notes'])], requested.cwd, requested.audience,
      { SCHOLARLY_BUILD_TARGET: 'slides', SCHOLARLY_NOTES_LINKS: JSON.stringify(links) })
    // Hash routing needs no rewrites, and hosts read _redirects only at the site root.
    await rm(path.join(stage, 'slides', '_redirects'), { force: true })
    const chinese = lang.startsWith('zh')
    await writeFile(path.join(stage, 'index.html'), `<!doctype html><html lang="${escapeHtml(lang)}"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=slides/"><title>${escapeHtml(title)}</title></head><body><a href="notes/">${chinese ? '阅读讲义' : 'Lecture notes'}</a> · <a href="slides/">${chinese ? '幻灯片' : 'Slides'}</a></body></html>`)
    await writeFile(path.join(stage, '.scholarly-notes.json'), JSON.stringify({ audience: requested.audience, speakerNotes: !!requested.speakerNotes, version: 2, format: 'split-static' }))
    if (managed) await rename(output, backup)
    // Windows cannot rename over an empty directory. rmdir refuses newly added contents.
    else if (existing && process.platform === 'win32') await rmdir(output)
    try { await rename(stage, output) }
    catch (error) {
      if (managed) await rename(backup, output)
      else if (existing && process.platform === 'win32')
        await mkdir(output).catch(err => { if (err.code !== 'EEXIST') throw err })
      throw error
    }
    if (managed) await rm(backup, { recursive: true, force: true })
    console.log(`[notes] Built ${output}; static reading pages: ${base}notes/; presentation: ${base}slides/.`)
    return { output }
  } finally { await rm(stage, { recursive: true, force: true }) }
}

async function renderNotes(entry, options, consume) {
  const cwd = options.cwd
  const stage = await mkdtemp(path.join(tmpdir(), 'scholarly-notes-'))
  let server, browser
  try {
    // Share the compiled reading document between static publication and PDF export.
    await buildSite(entry, stage, options)
    const require = createRequire(path.join(cwd, 'package.json'))
    const slidevRoot = path.dirname(require.resolve('@slidev/cli/package.json'))
    const { preview } = await loadExportRuntime('vite', slidevRoot)
    server = await preview({ configFile: false, root: cwd, base: options.base || '/',
      build: { outDir: stage }, preview: { host: '127.0.0.1', port: 0, open: false } })
    const { chromium } = await loadExportRuntime('playwright-chromium', cwd)
    browser = await chromium.launch({ headless: true, executablePath: options.executablePath })
    const context = await browser.newContext({ viewport: { width: 1280, height: 1000 }, colorScheme: 'light', reducedMotion: 'reduce' })
    const page = await context.newPage()
    const timeout = options.timeout || 30000
    page.setDefaultTimeout(timeout)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('requestfailed', request => errors.push(`${request.failure()?.errorText}: ${request.url()}`))
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`) })
    await page.addInitScript(() => localStorage.setItem('slidev-wake-lock', 'false'))
    const origin = `http://127.0.0.1:${server.httpServer.address().port}`
    // Discover the configured router from the actual built app, without reparsing author Markdown.
    await page.goto(`${origin}${options.base || '/'}`, { waitUntil: 'networkidle', timeout })
    const hashRouter = new URL(page.url()).hash.startsWith('#/')
    const route = notesHref(options.base || '/', hashRouter ? 'hash' : 'history', 'lecture-notes', {
      print: 'true', audience: options.audience, paper: options.paper, speakerNotes: String(!!options.speakerNotes),
    })
    await page.goto(`${origin}${route}`, { waitUntil: 'networkidle', timeout })
    await page.waitForFunction(() => document.querySelector('.notes-error') || document.querySelector('[data-notes-ready="true"]'))
    const failures = await page.locator('.notes-error').allTextContents()
    if (failures.length || errors.length) throw new Error(`Notes rendering failed: ${[...failures, ...errors].join('; ')}`)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.querySelectorAll('.scholarly-notes img')].map(image => image.decode()))
    })
    await page.emulateMedia({ media: 'print' })
    // Measure the exact printable column width; a wide screen can hide print-only overflows.
    const measurementStyle = await page.addStyleTag({ content: `.notes-workspace { width: ${options.paper === 'letter' ? 175.9 : 170}mm; } @page { @bottom-center { content: none; } }` })
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    const overflows = await page.locator('.notes-source').evaluateAll(sources => sources.flatMap(source => {
      const flow = source.querySelector('.notes-flow')
      const scope = flow || source.querySelector('.notes-supplement')
      if (!scope) return []
      const limit = source.getBoundingClientRect()
      return [...scope.querySelectorAll('p,table,pre,.katex-display,img,svg')].filter(el => {
        if (el.closest('.katex-mathml') || !el.getClientRects().length) return false
        const box = el.getBoundingClientRect()
        return box.right > limit.right + 2 || box.left < limit.left - 2 || el.scrollWidth > el.clientWidth + 2
      }).map(el => `Slide ${source.getAttribute('data-source-slide')}: ${el.tagName.toLowerCase()} ${el.textContent?.trim().slice(0, 80)}`)
    }))
    if (overflows.length) throw new Error(`Notes content exceeds the printable width. Split wide equations/tables or adjust the source:\n${[...new Set(overflows)].join('\n')}`)
    if (errors.length) throw new Error(`Notes rendering failed: ${errors.join('; ')}`)
    await measurementStyle.evaluate(el => el.remove())
    await page.emulateMedia({ media: 'screen' })
    return await consume({ page, stage, hashRouter, origin })
  } finally {
    await browser?.close()
    if (server) await new Promise((resolve, reject) => server.httpServer.close(error => error ? reject(error) : resolve()))
    await rm(stage, { recursive: true, force: true })
  }
}

export async function runNotes(requested) {
  const cwd = requested.cwd || process.cwd()
  const entry = path.resolve(cwd, requested.root || 'slides.md')
  const source = await stat(entry).catch(() => null)
  if (source?.isDirectory()) throw new Error(`Notes entry is a directory: ${entry}. Specify slides.md or another Slidev Markdown file.`)
  if (!source?.isFile()) throw new Error(`Notes entry not found: ${entry}. Specify a Slidev Markdown file.`)
  const options = { ...requested, ...notesOptions(requested), cwd, base: (requested.base || '/').replace(/\/?$/, '/') }
  if (options.speakerNotes && options.audience !== 'teacher') throw new Error('--speaker-notes requires --audience teacher.')
  if (options.command === 'dev') {
    console.log(`[notes] Open /lecture-notes?print=true (hash routing: /?print=true#/lecture-notes). Edition: ${options.audience}.`)
    return slidevCommand([entry, '--port', String(options.port || 3030), ...(options.open ? ['--open'] : [])], cwd, options.audience)
  }
  if (options.command === 'build') return publishSite(entry, options)
  if (options.command !== 'export') throw new Error('Use notes dev, notes build or notes export.')
  let output = options.output || defaultOutput(options, 'pdf')
  if (!output.toLowerCase().endsWith('.pdf')) output += '.pdf'
  output = path.resolve(cwd, output)
  if (output === entry) throw new Error('PDF output must not replace the source file.')
  return renderNotes(entry, options, async ({ page }) => {
    let temporaryPDF
    try {
      const { pdf, pages } = await renderNotesPDF(page, options)
      if (pdf.subarray(0, 5).toString() !== '%PDF-') throw new Error('Chromium did not produce a PDF.')
      await mkdir(path.dirname(output), { recursive: true })
      temporaryPDF = `${output}.${randomUUID()}.tmp`
      await writeFile(temporaryPDF, pdf)
      await rename(temporaryPDF, output)
      console.log(`[notes] Exported ${output} (${pages} pages; contents, chapter headers and footnotes).`)
      return { output, audience: options.audience }
    } finally { if (temporaryPDF) await rm(temporaryPDF, { force: true }) }
  })
}

export function printNotesHelp(cliName = 'scholarly') {
  console.log(`Usage: ${cliName} notes <dev|build|export> [slides.md] [options]

Experimental: commands, options and output may change in any minor release.

  dev     Preview slides and /lecture-notes from the same Markdown (port 3030)
  build   Publish separate slides/ and static notes/ in dist/notes-site
  export  Export lecture notes to dist/notes-student.pdf
          Teacher editions default to private/notes-site-teacher[-speaker-notes]
          and private/notes-teacher[-speaker-notes].pdf

  --audience student|teacher   Default: student; filter reading blocks from the other edition before compiling
  --port number                Preview port (dev only)
  --open                       Open the preview in a browser (dev only)
  --output path                Build directory or PDF file (build/export); a site is only
                               replaced by a build of the same edition
  --base /course/              Static website base path (build/export)
  --paper a4|letter            Default: a4 (export)
  --speaker-notes              Include presenter notes; requires teacher edition (build/export)
  --timeout ms                 Browser timeout, default 30000 (build/export)
  --executable-path path       Chromium executable (build/export)

Write public explanations in <Notes>, private answers in <Notes audience="teacher">.
<HandoutNotes> remains supported. Slidev's HTML presenter-note comments and /notes page stay separate.
Inherit slide section/subsection and appendix structure; notes.section remains a per-slide override.
Use notes.id for stable links and notes: false to omit content without losing chapter boundaries.
Default and two-cols layouts reflow; other layouts preserve their slide plus expanded notes.
Student builds remove presenter notes. Fonts and images must load, and print content must fit.
PDF includes page-numbered contents, chapter headers and Markdown page-bottom footnotes.
Source Markdown is never rewritten. Static build and PDF export need playwright-chromium installed in the project.`)
}
