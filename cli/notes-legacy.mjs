import path from 'node:path'
import { stat, mkdir, writeFile } from 'node:fs/promises'
import { loadExportRuntime } from './overflow.mjs'

export function parseNotesArgs(args) {
  const [command, ...rest] = args
  if (!['dev', 'build', 'export'].includes(command)) throw new Error('Use notes dev, notes build or notes export.')
  const options = { command, root: 'notes' }
  const allowed = command === 'export' ? ['output', 'paper', 'timeout', 'executable-path'] : command === 'dev' ? ['port'] : []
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
    const value = inline.length ? inline.join('=') : rest[++i]
    if (!value || value.startsWith('-')) throw new Error(`Missing value for --${name}.`)
    options[name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = value
  }
  if (options.paper && !['a4', 'letter'].includes(options.paper)) throw new Error('paper must be a4 or letter.')
  for (const name of ['timeout', 'port']) {
    if (options[name] === undefined) continue
    options[name] = Number(options[name])
    if (!Number.isSafeInteger(options[name]) || options[name] < 1 || (name === 'port' && options[name] > 65535))
      throw new Error(`${name} must be a positive integer${name === 'port' ? ' up to 65535' : ''}.`)
  }
  return options
}

export async function runNotes(options) {
  const cwd = options.cwd || process.cwd()
  const root = path.resolve(cwd, options.root || 'notes')
  if (!(await stat(path.join(root, 'index.md')).catch(() => null))?.isFile())
    throw new Error(`Notes entry not found: ${path.join(root, 'index.md')}. Create index.md and a .vitepress/config.mts using defineNotesConfig.`)
  const install = 'pnpm add -D vitepress@2.0.0-alpha.15 markdown-it-mathjax3@^4'
  const runtime = await loadExportRuntime('vitepress', root, install)
  if (options.command === 'build') {
    await runtime.build(root)
    return
  }
  let server, browser, keepAlive = false
  try {
    server = await runtime.createServer(root, { host: '127.0.0.1', port: options.command === 'dev' ? options.port ?? 5173 : 0, strictPort: options.command === 'dev' })
    await server.listen()
    if (options.command === 'dev') {
      server.printUrls()
      keepAlive = true
      return server
    }
    const { chromium } = await loadExportRuntime('playwright-chromium', root, 'pnpm add -D playwright-chromium, then pnpm exec playwright install chromium')
    browser = await chromium.launch({ headless: true, executablePath: options.executablePath })
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: 'light' })
    page.setDefaultTimeout(options.timeout ?? 30000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`) })
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}${server.config.base}`, { waitUntil: 'networkidle', timeout: options.timeout ?? 30000 })
    if (errors.length) throw new Error(`Notes rendering failed: ${errors.join('; ')}`)
    if (!await page.locator('.scholarly-notes').count())
      throw new Error('Notes theme not loaded. Re-export slidev-theme-scholarly/notes/theme from .vitepress/theme/index.ts.')
    await page.locator('#notes-content').waitFor()
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map(image => image.decode()))
    })
    if (errors.length) throw new Error(`Notes rendering failed: ${errors.join('; ')}`)
    await page.addStyleTag({ content: `@page { size: ${options.paper === 'letter' ? 'Letter' : 'A4'}; }` })
    const pdf = await page.pdf({
      printBackground: true, preferCSSPageSize: true, tagged: true, outline: true,
      displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;text-align:center;font:9px sans-serif;color:#555"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
    })
    let output = options.output || `${path.basename(root)}.pdf`
    if (!output.toLowerCase().endsWith('.pdf')) output += '.pdf'
    output = path.resolve(cwd, output)
    await mkdir(path.dirname(output), { recursive: true })
    await writeFile(output, pdf)
    console.log(`[notes] Exported ${output}`)
    return { output }
  } finally {
    await browser?.close()
    if (!keepAlive) await server?.close()
  }
}

export function printNotesHelp(cliName = 'scholarly') {
  console.log(`Usage: ${cliName} notes <dev|build|export> [directory] [options]

  dev     Preview independent Notes (default directory: notes; --port 5173)
  build   Build a static reading website in <directory>/.vitepress/dist
  export  Export index.md and its included chapters as one PDF

Export options:
  --output path.pdf          Default: <directory-name>.pdf in the working directory
  --paper a4|letter          Default: a4
  --timeout ms               Default: 30000
  --executable-path path     Chromium executable

Use defineNotesConfig from slidev-theme-scholarly/notes in .vitepress/config.mts.
Re-export slidev-theme-scholarly/notes/theme from .vitepress/theme/index.ts.
Notes need VitePress and markdown-it-mathjax3. PDF export also needs playwright-chromium.
No slides.md is required. Notes source files are never rewritten.`)
}
