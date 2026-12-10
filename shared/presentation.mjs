// One tab's teaching position, scoped to the Notes directory (no cross-deck state).
export function rememberSlide(notesLink, slideUrl, slideNo) {
  try {
    const notes = new URL(notesLink, slideUrl)
    const key = 'scholarly:present:' + notes.origin + notes.pathname.replace(/[^/]*$/, '')
    const slide = new URL(slideUrl)
    if (Number.isSafeInteger(slideNo) && slideNo > 0) {
      if (slide.hash.startsWith('#/')) slide.hash = slide.hash.replace(/^#\/[^?#]+/, '#/' + slideNo)
      else slide.pathname = slide.pathname.replace(/[^/]*$/, String(slideNo))
    }
    sessionStorage.setItem(key, slide.href)
  } catch { /* Storage can be disabled; ordinary links still work. */ }
}

// Also embedded into static Notes; keep this function free of module dependencies.
export function initNotesNavigation() {
  const back = document.querySelector('.notes-toolbar > a')
  if (!back) return () => {}
  const links = [back, ...document.querySelectorAll('.notes-unit-heading > a')]
  const original = links.map(link => link.getAttribute('href'))
  const route = url => url.pathname + (url.hash.startsWith('#/') ? url.hash.split(/[?#]/)[1] : '')
  const key = 'scholarly:present:' + location.origin + location.pathname.replace(/[^/]*$/, '')
  const scrollKey = 'scholarly:reading:' + location.pathname + location.hash
  try {
    const saved = new URL(sessionStorage.getItem(key))
    const fallback = new URL(back.href)
    const savedRoute = route(saved), fallbackRoute = route(fallback)
    if (saved.origin === location.origin && /\d+$/.test(savedRoute)
      && savedRoute.replace(/\d+$/, '') === fallbackRoute.replace(/\d+$/, '')) {
      back.href = saved.href
      for (const link of links.slice(1)) if (route(new URL(link.href)) === savedRoute) link.href = saved.href
    }
    const stored = sessionStorage.getItem(scrollKey)
    const y = Number(stored)
    if (stored !== null && Number.isFinite(y) && y >= 0) window.scrollTo({ top: y, behavior: 'instant' })
  } catch { /* Direct links remain usable without session storage. */ }
  let leaving = false
  const save = event => {
    if (leaving) return
    try { sessionStorage.setItem(scrollKey, String(window.scrollY)) } catch {}
    if (event?.type === 'click' && !event.ctrlKey && !event.metaKey && !event.shiftKey) leaving = true
  }
  addEventListener('pagehide', save)
  links.forEach(link => link.addEventListener('click', save))
  return () => {
    save()
    removeEventListener('pagehide', save)
    links.forEach(link => link.removeEventListener('click', save))
    links.forEach((link, i) => link.setAttribute('href', original[i]))
  }
}
