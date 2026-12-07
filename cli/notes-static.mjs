import { cp, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { initNotesNavigation } from '../shared/presentation.mjs'

// The source is rendered once by Slidev; readers receive HTML, CSS and this small enhancement only.
const readerScript = `const outline=document.querySelector('.notes-outline details');
if(outline)outline.open=!matchMedia('(max-width:760px)').matches;
function resizeSlides(){document.querySelectorAll('.notes-slide-frame').forEach(frame=>{const slide=frame.querySelector('.print-slide-container');if(!slide)return;const scale=frame.clientWidth/parseFloat(slide.style.width);frame.style.setProperty('--notes-slide-scale',scale);frame.style.setProperty('--notes-slide-height',parseFloat(slide.style.height)*scale+'px')})}
resizeSlides();addEventListener('resize',resizeSlides,{passive:true});addEventListener('beforeprint',resizeSlides);
document.querySelector('.notes-toolbar button')?.addEventListener('click',()=>{if(location.pathname.endsWith('/print.html'))window.print();else location.href='print.html?print=1'});
addEventListener('load',async()=>{await document.fonts.ready;await Promise.all([...document.images].map(image=>image.decode().catch(()=>{})));(${initNotesNavigation.toString()})()});
if(new URLSearchParams(location.search).get('print')==='1')addEventListener('load',async()=>{await document.fonts.ready;await Promise.all([...document.images].map(image=>image.decode().catch(()=>{})));window.print()});`

export const escapeHtml = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

export async function writeStaticNotes(page, renderedDir, output, { notesBase, slidesBase, hashRouter }) {
  const snapshot = await page.evaluate(({ slidesBase, hashRouter }) => {
    const root = document.querySelector('.scholarly-notes').cloneNode(true)
    const title = root.querySelector('.notes-cover h1').textContent.trim()
    const lang = document.documentElement.lang || root.lang || 'en'
    const chinese = (root.lang || lang).startsWith('zh')
    const sections = [...root.querySelectorAll('.notes-section')]
    // The section number is a separate span; keep a space between it and the title.
    const sectionLabel = section => {
      const heading = section.querySelector('h2').cloneNode(true)
      const number = heading.querySelector('.notes-section-number')
      number?.remove()
      return [number?.textContent.trim(), heading.textContent.trim()].filter(Boolean).join(' ')
    }
    const filenames = sections.map((_, i) => i ? `section-${i + 1}.html` : 'index.html')
    const idPages = Object.fromEntries([...root.querySelectorAll('[id]')].map(el =>
      [el.id, filenames[sections.indexOf(el.closest('.notes-section'))] || null]))
    const sourceLinks = Object.fromEntries([...root.querySelectorAll('.notes-unit')].map(el => [el.id, `${idPages[el.id]}#${encodeURIComponent(el.id)}`]))
    const vars = getComputedStyle(document.querySelector('.scholarly-notes'))
    for (const name of vars) if (name.startsWith('--')) root.style.setProperty(name, vars.getPropertyValue(name))
    root.querySelectorAll('.notes-flow').forEach(flow => flow.replaceChildren(flow.querySelector('.notes-reading-body')))
    root.querySelectorAll('canvas').forEach((canvas, i) => {
      const original = document.querySelectorAll('.scholarly-notes canvas')[i]
      const image = document.createElement('img')
      image.src = original.toDataURL()
      image.alt = original.getAttribute('aria-label') || (chinese ? '图表' : 'Chart')
      image.width = original.width; image.height = original.height
      canvas.replaceWith(image)
    })
    if (root.querySelector('iframe,input,select,textarea,video,audio'))
      throw new Error('Static Notes needs a static alternative for embedded media and form controls.')
    root.querySelectorAll('script,.notes-source button').forEach(el => el.remove())
    root.querySelectorAll('*').forEach(el => {
      for (const attribute of [...el.attributes]) if (/^on/i.test(attribute.name)) el.removeAttribute(attribute.name)
      for (const name of ['href', 'src', 'srcset', 'poster', 'style']) {
        const value = el.getAttribute(name)
        if (value?.includes(location.origin)) el.setAttribute(name, value.replaceAll(location.origin, ''))
      }
    })
    const slideLink = no => `${slidesBase}${hashRouter ? '#/' : ''}${no}`
    root.querySelector('.notes-toolbar > a').setAttribute('href', slideLink(1))
    root.querySelectorAll('.notes-unit-heading > a').forEach(el => el.setAttribute('href', slideLink(el.closest('.notes-unit').querySelector('.notes-source').dataset.sourceSlide)))
    // Vite inserts lazy stylesheets as absolute URLs. The temporary render server is not published.
    const styles = [...document.head.querySelectorAll('link[rel="stylesheet"],style')].map(el => el.outerHTML.replaceAll(location.origin, '')).join('\n')
    const documents = [...filenames, 'print.html'].map((filename, index) => {
      const full = filename === 'print.html'
      const copy = root.cloneNode(true)
      if (!full) {
        copy.querySelectorAll('.notes-section').forEach((el, i) => { if (i !== index) el.remove() })
        // Later chapters open at their own heading instead of repeating the cover.
        if (index) for (const el of copy.querySelectorAll('.notes-introduction,.notes-cover')) el.remove()
        if (index < sections.length - 1) copy.querySelector('.notes-end p')?.remove()
        copy.querySelectorAll('.notes-outline details > ol > li')[index]?.querySelector(':scope > a')?.setAttribute('aria-current', 'page')
        const nav = document.createElement('nav')
        nav.className = 'notes-page-navigation'
        nav.setAttribute('aria-label', chinese ? '章节导航' : 'Chapter navigation')
        for (const [i, label] of [[index - 1, chinese ? '上一节' : 'Previous'], [index + 1, chinese ? '下一节' : 'Next']]) {
          if (!filenames[i]) continue
          const a = document.createElement('a'); a.href = filenames[i]; a.textContent = `${label} · ${sectionLabel(sections[i])}`; nav.append(a)
        }
        copy.querySelector('main').append(nav)
      }
      copy.querySelector('.notes-toolbar button').textContent = chinese ? '打印全文 / 保存 PDF' : 'Print full notes / Save PDF'
      copy.querySelectorAll('a[href]').forEach(el => {
        const href = el.getAttribute('href')
        if (/^javascript:/i.test(href)) { el.removeAttribute('href'); return }
        const url = new URL(href, location.href)
        if (url.origin !== location.origin || url.pathname.startsWith(slidesBase)) return
        const id = decodeURIComponent(url.hash.split('#').at(-1))
        if (Object.hasOwn(idPages, id)) el.setAttribute('href', `${full || !idPages[id] ? '' : idPages[id]}#${encodeURIComponent(id)}`)
        else if (url.hash.startsWith('#/') || /\/\d+$/.test(url.pathname)) {
          const no = url.hash.match(/^#\/(\d+)/)?.[1] || url.pathname.match(/\/(\d+)$/)?.[1]
          if (no) el.setAttribute('href', slideLink(no))
        }
      })
      return { filename, title: full ? title : `${sectionLabel(sections[index])} · ${title}`, body: copy.outerHTML }
    })
    return { title, lang, variables: root.style.cssText, styles, documents, sourceLinks }
  }, { slidesBase, hashRouter })
  await mkdir(output, { recursive: true })
  // Retain stylesheet/font/image paths, but publish no Slidev modules, source maps, app HTML or SPA rewrites.
  await cp(renderedDir, output, { recursive: true, filter: file => !/\.(?:[cm]?js|map|html?)$/i.test(file) && !/(?:^|[\\/])(?:\.scholarly-notes\.json|_redirects)$/.test(file) })
  const extraStyle = '.notes-page-navigation{display:flex;flex-wrap:wrap;justify-content:space-between;gap:24px;margin-top:36px;padding-top:24px;border-top:1px solid var(--notes-rule);font-size:15px}@media print{.notes-page-navigation{display:none}}.notes-outline a[aria-current="page"]{color:var(--notes-accent);font-weight:600}'
  for (const document of snapshot.documents) await writeFile(path.join(output, document.filename), `<!doctype html>
<html lang="${escapeHtml(snapshot.lang)}" class="scholarly-notes-mode" style="${escapeHtml(snapshot.variables)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(document.title)}</title>${snapshot.styles}<style>${extraStyle}</style></head><body><div id="app">${document.body}</div><script>${readerScript}</script></body></html>`)
  const links = Object.fromEntries(Object.entries(snapshot.sourceLinks).map(([id, href]) => [id, `${notesBase}${href}`]))
  return { links, lang: snapshot.lang, title: snapshot.title }
}
