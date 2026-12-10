// Runs in the browser after Slidev has laid out the slide, including fonts/math.
// Export the same detector for the CLI and the theme's rendering checks.
export function findContentOverflows(root) {
  const canvas = root.getBoundingClientRect()
  const scale = canvas.width / root.offsetWidth || 1
  const header = root.querySelector('.beamer-header')
  const footer = root.querySelector('.beamer-footer')
  const findings = new Map()
  const visible = element => {
    const style = getComputedStyle(element)
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0'
  }
  for (const element of root.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,figcaption,td,th,pre,blockquote,.katex-display,img,video,canvas')) {
    if (element.closest('[data-scholarly-overflow-ignore],.katex-mathml')) continue
    if (!visible(element) || !element.getClientRects().length) continue
    if (Array.from(element.querySelectorAll('h1,h2,h3,h4,p,li,pre,.katex-display')).length) continue
    const rects = [element.getBoundingClientRect()]
    // Text ranges catch long unbroken headings/URLs even when their block fits.
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      if (!text.textContent.trim() || text.parentElement.closest('.katex-mathml') || !visible(text.parentElement)) continue
      const range = document.createRange()
      range.selectNodeContents(text)
      rects.push(...range.getClientRects())
    }
    let left = canvas.left, right = canvas.right, top = canvas.top, bottom = canvas.bottom
    const chrome = element.closest('.beamer-header,.beamer-footer')
    if (!chrome) {
      if (header) top = Math.max(top, header.getBoundingClientRect().bottom)
      if (footer) bottom = Math.min(bottom, footer.getBoundingClientRect().top)
    }
    for (let parent = element.parentElement; parent && parent !== root; parent = parent.parentElement) {
      const style = getComputedStyle(parent)
      const bounds = parent.getBoundingClientRect()
      if (/auto|scroll|hidden|clip/.test(style.overflowX) || parent.matches('section,article')) {
        left = Math.max(left, bounds.left + parent.clientLeft * scale)
        right = Math.min(right, bounds.left + (parent.clientLeft + parent.clientWidth) * scale)
      }
      if (/auto|scroll|hidden|clip/.test(style.overflowY) || parent.matches('section,article')) {
        top = Math.max(top, bounds.top + parent.clientTop * scale)
        bottom = Math.min(bottom, bounds.top + (parent.clientTop + parent.clientHeight) * scale)
      }
    }
    const horizontal = Math.max(0, ...rects.map(rect => Math.max(left - rect.left, rect.right - right))) / scale
    const vertical = Math.max(0, ...rects.map(rect => Math.max(top - rect.top, rect.bottom - bottom))) / scale
    if (Math.max(horizontal, vertical) <= 2) continue
    const group = element.closest('table,.katex-display,pre') || element
    const kind = group.matches('table') ? 'table' : group.matches('.katex-display') ? 'formula'
      : group.matches('h1,h2,h3,h4') ? 'heading' : group.tagName.toLowerCase()
    const previous = findings.get(group)
    if (previous && previous.overflow >= Math.max(horizontal, vertical)) continue
    findings.set(group, {
      element: kind,
      text: (group.getAttribute('alt') || group.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 100),
      horizontal: Math.round(horizontal), vertical: Math.round(vertical),
      overflow: Math.round(Math.max(horizontal, vertical)),
      suggestion: kind === 'table' ? 'Split the table across slides or reduce its columns.'
        : kind === 'formula' ? 'Break the equation into aligned lines or reduce its size.'
          : kind === 'heading' ? 'Shorten the heading or reduce fontsize.h1/h2/h3.'
            : 'Shorten the content or split it across slides.'
    })
  }
  return [...findings.values()]
}
