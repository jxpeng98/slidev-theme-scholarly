import path from 'node:path'
import { mkdir, rename, rm, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { loadExportRuntime, overflowOptions, printOverflowReport, resolveSlidesForExport } from './overflow.mjs'
import { handoutRange } from '../shared/handout.mjs'
import { findContentOverflows } from '../shared/overflow.mjs'

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

export function parseSlidesHtmlArgs(args, defaultEntry = 'slides.md') {
  const result = { entry: defaultEntry, ...overflowOptions(args) }
  const values = ['format', 'output', 'range', 'wait', 'timeout', 'executable-path']
  let entry = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--dark' || arg === '--skip-overflow-check') { result[arg === '--dark' ? 'dark' : 'skipOverflowCheck'] = true; continue }
    if (!arg.startsWith('-')) {
      if (entry) throw new Error(`Unexpected argument: ${arg}`)
      result.entry = arg; entry = true; continue
    }
    const [name, ...inline] = arg.replace(/^--/, '').split('=')
    if (!arg.startsWith('--') || !values.includes(name)) throw new Error(`Unknown HTML export option: ${arg}`)
    const value = inline.length ? inline.join('=') : args[++i]
    if (!value || value.startsWith('-')) throw new Error(`Missing value for --${name}.`)
    result[name.replace(/-([a-z])/g, (_, char) => char.toUpperCase())] = value
  }
  if (result.format !== 'html') throw new Error('Use --format html for the offline Slides reader.')
  for (const name of ['wait', 'timeout']) if (result[name] !== undefined) {
    result[name] = Number(result[name])
    if (!Number.isFinite(result[name]) || result[name] < (name === 'wait' ? 0 : 1)) throw new Error(`${name} must be ${name === 'wait' ? 'non-negative' : 'positive'}.`)
  }
  return result
}

export function slidesHtml(slides, title, lang = 'en') {
  if (!slides.length) throw new Error('No slides to export.')
  const zh = lang.startsWith('zh')
  const labels = zh ? ['上一页', '下一页', '全屏', '目录', '幻灯片', '文本版本', '浏览器不支持全屏。'] : ['Previous', 'Next', 'Fullscreen', 'Contents', 'Slide', 'Text version', 'Fullscreen is unavailable.']
  return `<!doctype html>
<html lang="${escape(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title>
<style>
:root{color-scheme:light;font:14px/1.5 system-ui,sans-serif;color:#30272a;background:#f4f1ed}*{box-sizing:border-box}body{margin:0}button,select{font:inherit;color:inherit;background:transparent;border:1px solid #c9c1bf;border-radius:4px;min-height:44px;padding:8px 12px}button{cursor:pointer}button:hover:enabled,select:hover{background:#e9e2dd}button:disabled{opacity:.4;cursor:default}:focus-visible{outline:2px solid #852535;outline-offset:2px}::selection{background:#e8c7cd}main{padding-bottom:76px}.slide{margin:0}.slide img{display:block;width:100%;height:auto}.js .slide{display:none}.js .slide.active{display:block}.js .slide img{height:calc(100dvh - 132px - env(safe-area-inset-bottom));object-fit:contain}.transcript{max-width:75ch;margin:16px auto;padding:0 20px}.transcript summary{min-height:44px;padding:10px 0;cursor:pointer}.transcript pre{white-space:pre-wrap;font:inherit}nav{display:none;position:fixed;inset:auto 0 0;align-items:center;gap:8px;padding:8px 20px calc(8px + env(safe-area-inset-bottom));min-height:60px;background:#faf8f5;border-top:1px solid #d6cdca}.js nav{display:flex}output{font-variant-numeric:tabular-nums;white-space:nowrap}select{min-width:0;max-width:40vw;flex:1}nav p{position:absolute;bottom:100%;right:20px;background:#faf8f5;padding:12px;border:1px solid #d6cdca}nav p:empty{display:none}@media(max-width:600px){nav{padding-inline:8px;gap:4px}button,select{padding-inline:8px;font-size:13px}select{max-width:28vw}}@media print{nav,details{display:none!important}.js .slide{display:block;break-after:page}.js .slide img{height:auto}main{padding:0}}
</style></head><body><main>${slides.map((slide, index) => `<section class="slide${index ? '' : ' active'}" aria-label="${escape(labels[4])} ${slide.no}"><img src="data:image/png;base64,${slide.png}" alt="${escape(slide.title)}" width="${slide.width}" height="${slide.height}"><details class="transcript"><summary>${labels[5]}</summary><pre>${escape(slide.text)}</pre></details></section>`).join('\n')}</main>
<nav aria-label="${labels[4]}"><button id="prev">${labels[0]}</button><output aria-live="polite"></output><button id="next">${labels[1]}</button><select aria-label="${labels[3]}">${slides.map((slide, i) => `<option value="${i}">${slide.no} · ${escape(slide.title)}</option>`).join('')}</select><button id="full">${labels[2]}</button><p role="alert"></p></nav>
<script>
const slides=[...document.querySelectorAll('.slide')],select=document.querySelector('select'),prev=document.querySelector('#prev'),next=document.querySelector('#next');let current=0;
function show(index){current=Math.max(0,Math.min(slides.length-1,index));slides.forEach((slide,i)=>slide.classList.toggle('active',i===current));select.value=String(current);prev.disabled=current===0;next.disabled=current===slides.length-1;document.querySelector('output').textContent=(current+1)+' / '+slides.length;history.replaceState(null,'','#'+(current+1));scrollTo(0,0)}
function fromHash(){const value=Number(location.hash.slice(1));show(Number.isSafeInteger(value)&&value>0?value-1:0)}
prev.onclick=()=>show(current-1);next.onclick=()=>show(current+1);select.onchange=()=>show(Number(select.value));addEventListener('hashchange',fromHash);
addEventListener('keydown',event=>{if(event.altKey||event.ctrlKey||event.metaKey||event.target.closest('button,select,input,textarea,summary,[contenteditable]'))return;let to;if(['ArrowRight','PageDown',' '].includes(event.key))to=current+1;else if(['ArrowLeft','PageUp'].includes(event.key))to=current-1;else if(event.key==='Home')to=0;else if(event.key==='End')to=slides.length-1;if(to!==undefined){event.preventDefault();show(to)}});
document.querySelector('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.querySelector('[role=alert]').textContent=${JSON.stringify(labels[6])}}};
document.documentElement.classList.add('js');fromHash();
</script></body></html>`
}

export async function exportSlidesHtml(entry, requested = {}) {
  const cwd = requested.cwd || process.cwd(), source = path.resolve(cwd, entry)
  let output = path.resolve(cwd, requested.output || `${path.basename(entry, path.extname(entry))}-slides.html`)
  if (!/\.html?$/i.test(output)) output += '.html'
  if (output === source) throw new Error('HTML output must not replace the source file.')
  const { createServer, resolveOptions } = await loadExportRuntime('@slidev/cli', cwd)
  const { chromium } = await loadExportRuntime('playwright-chromium', cwd)
  const environment = ['SCHOLARLY_NOTES_EDITION', 'SCHOLARLY_BUILD_TARGET', 'SCHOLARLY_NOTES_LINKS']
  const previous = environment.map(name => process.env[name])
  let server, browser, temporary
  const errors = []
  try {
    process.env.SCHOLARLY_NOTES_EDITION = 'student'; process.env.SCHOLARLY_BUILD_TARGET = 'slides'; process.env.SCHOLARLY_NOTES_LINKS = '{}'
    const options = await resolveSlidesForExport(resolveOptions, source)
    const range = handoutRange(options.data.slides.length, requested.range)
    if (!range.length) throw new Error('No slides in the requested range.')
    const { canvasWidth: width, aspectRatio, title, lang } = options.data.config
    const height = Math.round(width / aspectRatio)
    server = await createServer(options, { server: { port: 0, host: '127.0.0.1' }, clearScreen: false, logLevel: 'error' })
    await server.listen()
    browser = await chromium.launch({ headless: true, executablePath: requested.executablePath })
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme: requested.dark || options.data.config.colorSchema === 'dark' ? 'dark' : 'light', reducedMotion: 'reduce' })
    page.setDefaultTimeout(requested.timeout ?? 30000)
    page.on('pageerror', error => errors.push(error.message))
    page.on('requestfailed', request => errors.push(request.url()))
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`) })
    await page.addInitScript(() => localStorage.setItem('slidev-wake-lock', 'false'))
    const query = new URLSearchParams({ print: 'true', range: range.join(',') })
    const route = options.data.config.routerMode === 'hash' ? `?${query}#/print` : `print?${query}`
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}${server.config.base}${route}`, { waitUntil: 'networkidle' })
    const captured = [], findings = []
    for (const no of range) {
      const frame = page.locator(`#print-container [data-slidev-no="${no}"]`).first()
      const slide = frame.locator('.slidev-layout')
      await slide.waitFor({ state: 'visible' })
      await page.waitForFunction(() => !document.querySelector('.slidev-slide-loading'))
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(image => image.decode())) })
      if (requested.wait ?? 300) await page.waitForTimeout(requested.wait ?? 300)
      if (await slide.locator('iframe,video,audio,input,select,textarea').count()) throw new Error(`Slide ${no} contains media or form controls. Provide a static alternative for offline HTML, or use scholarly build.`)
      if (!requested.skipOverflowCheck) for (const finding of await slide.evaluate(findContentOverflows)) findings.push({ slide: no, ...finding })
      const text = await slide.evaluate(element => {
        const replacements = [...element.querySelectorAll('.katex')].map(math => {
          const original = math.closest('.katex-display') || math
          const tex = math.querySelector('annotation[encoding="application/x-tex"]')?.textContent
          if (!tex) return null
          const replacement = document.createElement(original === math ? 'span' : 'p')
          replacement.textContent = original === math ? `$${tex}$` : `$$${tex}$$`
          original.replaceWith(replacement)
          return { original, replacement }
        }).filter(Boolean)
        const text = element.innerText
        for (const { original, replacement } of replacements) replacement.replaceWith(original)
        return text
      })
      const heading = await slide.locator('h1,h2').first().textContent().catch(() => '')
      captured.push({ no, title: heading?.trim() || `Slide ${no}`, text, width, height, png: (await frame.screenshot({ type: 'png', animations: 'disabled' })).toString('base64') })
    }
    if (errors.length) throw new Error(`HTML export failed to render: ${[...new Set(errors)].join('; ')}`)
    if (!requested.skipOverflowCheck) printOverflowReport({ slidesChecked: captured.length, findings })
    // Final frames deliberately replace arbitrary runtime components in the offline reader.
    const html = slidesHtml(captured, title || path.basename(entry), lang || 'en')
    await mkdir(path.dirname(output), { recursive: true })
    temporary = `${output}.${randomUUID()}.tmp`
    await writeFile(temporary, html); await rename(temporary, output)
    console.log(`[html] ${captured.length} slides exported: ${output}\nOffline reader: final slide frames and text; no Notes, presenter comments or live components.`)
    return { output, slides: captured.length }
  } catch (error) {
    if (errors.length) throw new Error(`HTML export failed to render: ${[...new Set(errors)].join('; ')}`, { cause: error })
    throw error
  } finally {
    await browser?.close(); await server?.close()
    if (temporary) await rm(temporary, { force: true })
    environment.forEach((name, i) => { if (previous[i] === undefined) delete process.env[name]; else process.env[name] = previous[i] })
  }
}
